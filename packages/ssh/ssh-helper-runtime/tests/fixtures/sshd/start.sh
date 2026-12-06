#!/bin/sh
set -eu
ssh-keygen -q -t ed25519 -N '' -f /etc/ssh/ssh_host_ed25519_key
install -d -m 700 -o kh -g kh /home/kh/.ssh
install -m 600 -o kh -g kh /fixture-key.pub /home/kh/.ssh/authorized_keys
install -d -m 700 -o kh -g kh /home/kh/workspace
exec /usr/sbin/sshd -D -e -f /etc/ssh/sshd_config
