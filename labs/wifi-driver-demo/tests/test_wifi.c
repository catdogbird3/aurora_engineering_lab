#include <stdio.h>
#include "../src/wifi_driver.h"

static int passed = 0;
static int failed = 0;

static void report(const char *name, int condition)
{
    if (condition) {
        printf("[PASS] %s\n", name);
        passed++;
    } else {
        printf("[FAIL] %s\n", name);
        failed++;
    }
}

int main(void)
{
    /* TC01: WiFi initialization */
    wifi_init();
    wifi_process();
    report("WiFi initialization", wifi_get_state() == WIFI_CONNECTING);

    /* TC02: Normal connection */
    wifi_on_connected();
    report("Normal connection", wifi_get_state() == WIFI_CONNECTED);

    /* TC03: Reconnect after disconnect */
    wifi_on_disconnected();
    wifi_process();
    report("Reconnect after disconnect", wifi_get_state() == WIFI_CONNECTING);

    printf("%d passed, %d failed\n", passed, failed);
    return failed == 0 ? 0 : 1;
}

