import React, { useRef } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

export default function ExpoLeafletMap({
  location = { lat: 40.4167, lng: -3.7032 },
  zoom = 13,
  markers = [],
  onMapPress,
  onMarkerPress,
}) {
  const webViewRef = useRef(null);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { padding: 0; margin: 0; }
        html, body, #map { height: 100%; width: 100vw; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const map = L.map('map', { zoomControl: false }).setView([${location.lat}, ${location.lng}], ${zoom});
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap'
        }).addTo(map);

        const markers = ${JSON.stringify(markers)};
        markers.forEach((m, index) => {
          const marker = L.marker([m.lat, m.lng]).addTo(map);
          marker.on('click', () => {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'markerPress', index }));
          });
        });

        map.on('click', function(e) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ 
            type: 'mapPress', 
            coordinate: { latitude: e.latlng.lat, longitude: e.latlng.lng } 
          }));
        });
      </script>
    </body>
    </html>
  `;

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "mapPress" && onMapPress) {
        onMapPress({ nativeEvent: { coordinate: data.coordinate } });
      } else if (data.type === "markerPress" && onMarkerPress) {
        onMarkerPress(data.index);
      }
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
});
