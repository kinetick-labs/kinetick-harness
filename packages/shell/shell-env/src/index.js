/**
 * Tool-independent shell environment plugin: owns the `ctx.shellEnv` registry of
 * trusted, per-execution `KH_*` variables consumed by the model-facing shell
 * tools (`kh-tool-bash`, `kh-tool-pwsh`). Built-in shell facts are owned by
 * the registry itself while plugins can register additional, enumerable facts
 * with effect-scoped disposal.
 *
 * @module @kinetick-labs/kh-shell-env
 */
import { dirname } from 'node:path';
import { Service } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { KH_ENV_PREFIX } from '@kinetick-labs/kh-shell';
import { KH_HOME_ENV, resolveKhHome } from '@kinetick-labs/kh-home-paths';
import { ShellEnvError } from "./error.js";
export { ShellEnvError } from "./error.js";
export const name = 'shell-env';
export const inject = [];
/** Runtime configuration schema for the shell-env plugin. */
export const Config = z.object({
    khHome: z.string(),
});
const KH_SHELL_KEY = `${KH_ENV_PREFIX}SHELL`;
const KH_SESSION_ID_KEY = `${KH_ENV_PREFIX}SESSION_ID`;
const KH_PROFILE_KEY = `${KH_ENV_PREFIX}PROFILE`;
const KH_PROFILE_DIR_KEY = `${KH_ENV_PREFIX}PROFILE_DIR`;
const KH_INSTALL_DIR_KEY = `${KH_ENV_PREFIX}INSTALL_DIR`;
const KH_NODE_EXECUTABLE_KEY = `${KH_ENV_PREFIX}NODE_EXECUTABLE`;
const RESERVED_BASH_ENV_KEYS = new Set([
    KH_HOME_ENV,
    KH_SHELL_KEY,
    KH_SESSION_ID_KEY,
    KH_PROFILE_KEY,
    KH_PROFILE_DIR_KEY,
    KH_INSTALL_DIR_KEY,
    KH_NODE_EXECUTABLE_KEY,
]);
const BASH_ENV_KEY_SUFFIX = /^[A-Z][A-Z0-9_]*$/;
/**
 * Registry (`ctx.shellEnv`) for trusted, per-execution `KH_*` variables.
 * The namespace is rebuilt for every model shell call: ambient `KH_*` values
 * are discarded by the executor, then the registry's current snapshot is
 * injected. Built-in shell facts remain owned by the registry itself while
 * plugins can register additional, enumerable facts with effect-scoped
 * disposal.
 */
export class ShellEnvRegistry extends Service {
    contributors = new Map();
    keyOwners = new Map();
    khHome;
    /**
     * Create and install the `ctx.shellEnv` service.
     * @param ctx - Cordis context that owns the service and registrations.
     * @param config - home-directory configuration for the built-in variables.
     */
    constructor(ctx, config = {}) {
        super(ctx, 'shellEnv');
        this.khHome = resolveKhHome(config.khHome);
    }
    /**
     * Register one environment contributor. Names and keys are unique; built-in
     * keys are reserved. Registration is disposed with the calling plugin fiber.
     * @param contributor - declared key ownership and per-execution resolver.
     * @returns the disposer that unregisters the contribution.
     */
    register(contributor) {
        const dispose = this.ctx.effect(function* () {
            if (contributor.name.trim().length === 0) {
                throw new Error('bash env contributor name must be non-empty');
            }
            if (this.contributors.has(contributor.name)) {
                throw new Error(`bash env contributor "${contributor.name}" is already registered`);
            }
            const variables = Object.entries(contributor.variables);
            for (const [key, variable] of variables) {
                if (!key.startsWith(KH_ENV_PREFIX)
                    || !BASH_ENV_KEY_SUFFIX.test(key.slice(KH_ENV_PREFIX.length))) {
                    throw new Error(`bash env contributor "${contributor.name}" declared invalid key "${key}"`);
                }
                if (RESERVED_BASH_ENV_KEYS.has(key)) {
                    throw new Error(`bash env contributor "${contributor.name}" cannot own reserved key "${key}"`);
                }
                if (variable.description.trim().length === 0) {
                    throw new Error(`bash env contributor "${contributor.name}" must describe "${key}"`);
                }
                const owner = this.keyOwners.get(key);
                if (owner !== undefined) {
                    throw new Error(`bash env key "${key}" is already owned by contributor "${owner}"; contributor "${contributor.name}" cannot also own it`);
                }
            }
            this.contributors.set(contributor.name, contributor);
            for (const [key] of variables)
                this.keyOwners.set(key, contributor.name);
            yield () => {
                this.contributors.delete(contributor.name);
                for (const [key] of variables)
                    this.keyOwners.delete(key);
            };
        }.bind(this), 'bashEnv.register()');
        return () => void dispose();
    }
    /**
     * Build the trusted `KH_*` snapshot for one shell tool execution.
     * @param execution - the current tool execution.
     * @returns an immutable environment overlay containing built-ins and current contributions.
     */
    collect(execution) {
        const values = {
            [KH_HOME_ENV]: this.khHome,
            [KH_SHELL_KEY]: '1',
        };
        // A single-executable application runs its embedded entry instead of a script argument. The
        // browser worker image answers no `node:sea`, so the module is looked up at run time.
        const sea = process.getBuiltinModule('node:sea');
        if (sea === undefined || !sea.isSea())
            values[KH_NODE_EXECUTABLE_KEY] = process.execPath;
        if (execution.agent !== undefined) {
            values[KH_SESSION_ID_KEY] = execution.agent.session.header.id;
        }
        const profile = this.ctx.get('profileContext');
        if (profile !== undefined) {
            values[KH_PROFILE_KEY] = profile.name;
            values[KH_PROFILE_DIR_KEY] = profile.dir;
            values[KH_INSTALL_DIR_KEY] = dirname(profile.installAnchor);
        }
        for (const contributor of [...this.contributors.values()].sort((left, right) => left.name.localeCompare(right.name))) {
            const resolved = contributor.resolve(execution);
            for (const [rawKey, value] of Object.entries(resolved)) {
                const key = rawKey;
                if (!Object.hasOwn(contributor.variables, key)) {
                    throw new ShellEnvError(`bash env contributor "${contributor.name}" returned undeclared key "${key}"`, 'SHELL_ENV_CONTRIBUTION_INVALID');
                }
                if (typeof value !== 'string') {
                    throw new ShellEnvError(`bash env contributor "${contributor.name}" returned a non-string value for "${key}"`, 'SHELL_ENV_CONTRIBUTION_INVALID');
                }
                values[key] = value;
            }
        }
        return Object.freeze(Object.fromEntries(Object.entries(values).sort(([left], [right]) => left.localeCompare(right))));
    }
    // TODO(bash-env-list-builtins): Include registry-owned built-ins before diagnostics,
    // prompt, or UI code treats list() as an exhaustive environment catalog.
    /**
     * Enumerate plugin-contributed variables without executing their resolvers.
     * @returns declarations sorted by environment variable name.
     */
    list() {
        return [...this.contributors.values()]
            .flatMap(contributor => Object.entries(contributor.variables).map(([key, variable]) => ({
            contributor: contributor.name,
            description: variable.description,
            key: key,
        })))
            .sort((left, right) => left.key.localeCompare(right.key));
    }
}
/**
 * Load the shell-env plugin: register the `ctx.shellEnv` registry service.
 * @param ctx - Cordis context that owns the service and registrations.
 * @param config - home-directory configuration for the built-in variables.
 */
export function apply(ctx, config = {}) {
    new ShellEnvRegistry(ctx, config);
}
//# sourceMappingURL=index.js.map