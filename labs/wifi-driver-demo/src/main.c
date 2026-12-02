#include <stdio.h>
#include "wifi_driver.h"

int main(void)
{
    wifi_init();
    wifi_process();
    printf("State after process: %d\n", (int)wifi_get_state());

    wifi_on_connected();
    printf("State after connected: %d\n", (int)wifi_get_state());

    wifi_on_disconnected();
    wifi_process();
    printf("State after disconnect + process: %d\n", (int)wifi_get_state());

    return 0;
}

