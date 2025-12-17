import React from 'react';

const HowToConnect = () => {
  return (
    <div style={{padding: '32px', maxWidth: 900, margin: 'auto'}}>
      <h1 style={{color: '#233A7D', fontWeight: 700, marginBottom: 18}}>How to Connect Your Device</h1>
      <p style={{fontSize: 17, marginBottom: 28}}>
        Connect your device to our IoT platform quickly! Just follow these steps to add your device and publish your data (like AQI, temperature, or any sensor value) using MQTT and your unique Auth Key.
      </p>
      <ol style={{fontSize: 17, lineHeight: 1.8, marginBottom: 32}}>
        <li>
          <b>Add Your Device:</b>
          <ul>
            <li>Go to <b>Devices</b> in the sidebar and click <b>Add Device</b>.</li>
            <li>Fill in your device name/type and submit.</li>
            <li>Copy the <b>Auth Key</b> shown after saving. You will use this in your code.</li>
            <li>
              After adding your device, you will also see your <b>MQTT Topic</b>. 
              This topic is unique for your device and must be used in your code to publish data.
            </li>
          </ul>
        </li>
        <li>
          <b>Connect to WiFi & MQTT Broker:</b>
          <ul>
            <li>Use the following code format to connect your device (ESP32/ESP8266/Arduino) to WiFi and MQTT.</li>
          </ul>
          <div style={{background: '#f5f7fa', borderRadius: 8, padding: '12px 16px', margin: '12px 0', overflowX: 'auto'}}>
            <code style={{whiteSpace: 'pre-line', fontSize: 15, display: 'block'}}>
{`#include <WiFi.h>
#include <PubSubClient.h>

// Wi-Fi credentials
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// MQTT Broker settings
const char* mqtt_server = "broker.hivemq.com"; // Or your broker
const char* auth_key = "YOUR_AUTH_KEY"; // Paste your device Auth Key here
String mqtt_topic = "YOUR_MQTT_TOPIC"; // Use the MQTT topic provided after adding your device

WiFiClient espClient;
PubSubClient client(espClient);

void setup_wifi() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void reconnect() {
  while (!client.connected()) {
    String clientId = "ESP32Client-" + String(random(0xffff), HEX);
    client.connect(clientId.c_str());
    // Optionally subscribe to topics here
  }
}

void setup() {
  Serial.begin(115200);
  setup_wifi();
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  // Publish your sensor data as JSON string to mqtt_topic
  String payload = "{\"your_data_key\": your_value}";
  client.publish(mqtt_topic.c_str(), payload.c_str());
  delay(2000); // Adjust delay as needed
}
`}
            </code>
          </div>
        </li>
        <li>
          <b>How to Publish Any Sensor Data (Example):</b>
          <ul>
            <li>Format your payload as a JSON string with your sensor data key and value.</li>
            <li>Publish it to your unique topic that includes your Auth Key.</li>
          </ul>
          <div style={{background: '#f5f7fa', borderRadius: 8, padding: '12px 16px', margin: '12px 0', overflowX: 'auto'}}>
            <code style={{whiteSpace: 'pre-line', fontSize: 15, display: 'block'}}>
{`// Example: Publish temperature data
String payload = "{\"temperature\": 25.3}";
client.publish(mqtt_topic.c_str(), payload.c_str());

// Example: Publish AQI data
String payload = "{\"AQI_PM2.5\": 87, \"AQI_PM10\": 65}";
client.publish(mqtt_topic.c_str(), payload.c_str());
`}
            </code>
          </div>
        </li>
        <li>
          <b>Check Dashboard:</b>
          <ul>
            <li>Your data will appear on the dashboard in real-time if your device is publishing correctly.</li>
            <li>Use the correct topic and Auth Key for each device.</li>
          </ul>
        </li>
      </ol>
      <div style={{
        background: '#eaf1fb',
        borderRadius: 10,
        padding: 16,
        color: '#233A7D',
        fontSize: 16,
        marginTop: 32
      }}>
        <b>Tip:</b> You can add any sensor or data type—just use the right MQTT topic and JSON format!
        <br /><br />
        <b>Need Help?</b> Visit the FAQ or contact support.
      </div>
    </div>
  );
};

export default HowToConnect;