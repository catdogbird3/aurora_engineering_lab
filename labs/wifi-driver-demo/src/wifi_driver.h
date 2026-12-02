#ifndef WIFI_DRIVER_H
#define WIFI_DRIVER_H

typedef enum {
    WIFI_IDLE = 0,
    WIFI_CONNECTING,
    WIFI_CONNECTED,
    WIFI_ERROR
} wifi_state_t;

void wifi_init(void);
void wifi_connect(void);
void wifi_on_connected(void);
void wifi_on_disconnected(void);
void wifi_process(void);
wifi_state_t wifi_get_state(void);

#endif

