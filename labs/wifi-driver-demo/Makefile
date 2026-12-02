CC ?= gcc
CFLAGS ?= -Wall -Wextra -Werror -std=c11
BUILD_DIR := build

.PHONY: all test clean

all: $(BUILD_DIR)/firmware_sim $(BUILD_DIR)/test_wifi

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/firmware_sim: src/main.c src/wifi_driver.c | $(BUILD_DIR)
	$(CC) $(CFLAGS) src/main.c src/wifi_driver.c -o $(BUILD_DIR)/firmware_sim

$(BUILD_DIR)/test_wifi: tests/test_wifi.c src/wifi_driver.c | $(BUILD_DIR)
	$(CC) $(CFLAGS) tests/test_wifi.c src/wifi_driver.c -o $(BUILD_DIR)/test_wifi

test: $(BUILD_DIR)/test_wifi
	./$(BUILD_DIR)/test_wifi

clean:
	rm -rf $(BUILD_DIR) logs

