#pragma once
#include "transport.h"
typedef struct kh_frame_forwarding_client kh_frame_forwarding_client;
typedef struct kh_frame_forwarding_surface kh_frame_forwarding_surface;
typedef struct kh_frame_forwarding_event { int kind; char text[KH_FRAME_FORWARDING_TEXT_CAPACITY]; } kh_frame_forwarding_event;
kh_frame_forwarding_client* kh_frame_forwarding_connect(const char* tx, char* error, size_t error_size);
typedef struct kh_frame_forwarding_connect_options {
  void* device;
  uint32_t timeout_ms;
  void* cancellation_context;
  int (*cancelled)(void*);
} kh_frame_forwarding_connect_options;
kh_frame_forwarding_client* kh_frame_forwarding_connect_with_options(const char* tx,
  const kh_frame_forwarding_connect_options* options, char* error, size_t error_size);
kh_frame_forwarding_surface* kh_frame_forwarding_acquire(kh_frame_forwarding_client* client, uint32_t width, uint32_t height);
int kh_frame_forwarding_write_bgra(kh_frame_forwarding_surface* surface, const void* pixels, size_t stride);
int kh_frame_forwarding_submit(kh_frame_forwarding_client* client, kh_frame_forwarding_surface* surface, uint64_t frame_id, const char* metadata_json);
int kh_frame_forwarding_trim(kh_frame_forwarding_client* client);
int kh_frame_forwarding_poll(kh_frame_forwarding_client* client, uint32_t timeout_ms, kh_frame_forwarding_event* event);
int kh_frame_forwarding_send(kh_frame_forwarding_client* client, const char* json);
void kh_frame_forwarding_close(kh_frame_forwarding_client* client);
