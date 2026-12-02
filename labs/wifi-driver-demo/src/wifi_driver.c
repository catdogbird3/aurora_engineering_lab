#include "wifi_driver.h"

static wifi_state_t state = WIFI_IDLE;

void wifi_init(void)
{
    state = WIFI_IDLE;
}

void wifi_connect(void)
{
    state = WIFI_CONNECTING;
}

void wifi_on_connected(void)
{
    state = WIFI_CONNECTED;
}

void wifi_on_disconnected(void)
{
    /* BUG: Missing state transition so state stays WIFI_CONNECTED */
}

void wifi_process(void)
{
    if (state == WIFI_IDLE) {
        wifi_connect();
    }
}

wifi_state_t wifi_get_state(void)
{
    return state;
}

