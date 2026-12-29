# Panduan Program & Upload Radio DSP (ESP-12F) Hanya dengan HP

**Alur utama:** edit di Acode → kompilasi di Termux → upload pertama lewat kabel → update lewat web.

## 1. Yang dibutuhkan
- HP Android 64-bit, ruang kosong sekitar 2 GB, mendukung USB OTG
- Termux, Acode, aplikasi ESP8266 Loader (Bluino)
- ESP downloader, kabel USB-C dan adapter OTG

## 2. Kerangka program (`~/radio/radio.ino`)
Simpan kode ini sebagai dasar. Bagian radio, OLED, dan rotary ditambahkan di dalamnya.

```cpp
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ESP8266HTTPUpdateServer.h>

const char* SSID = "NAMA_WIFI";
const char* PASS = "SANDI_WIFI";

ESP8266WebServer server(80);
ESP8266HTTPUpdateServer updater;

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  for (int i = 0; i < 30 && WiFi.status() != WL_CONNECTED; i++) delay(500);
  if (WiFi.status() != WL_CONNECTED) {      // cadangan: hotspot sendiri
    WiFi.mode(WIFI_AP);
    WiFi.softAP("Radio-LPTech", "12345678"); // ganti sandinya
  }
  Serial.println(WiFi.getMode() == WIFI_AP ? WiFi.softAPIP() : WiFi.localIP());

  updater.setup(&server, "/update", "admin", "ganti-sandi");
  server.on("/", []() { server.send(200, "text/plain", "Radio DSP by LP Tech"); });
  server.begin();
}

void loop() {
  server.handleClient();   // jangan pakai delay() panjang di loop
}
```

## 3. Dapatkan file .bin lewat Termux

### Pasang sekali saja
```bash
termux-setup-storage
pkg install proot-distro
proot-distro install ubuntu
proot-distro login ubuntu --termux-home
```
Lanjutkan **di dalam Ubuntu**:
```bash
apt update && apt install -y curl python3 ca-certificates
curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | BINDIR=/usr/local/bin sh
arduino-cli config init
arduino-cli config add board_manager.additional_urls https://arduino.esp8266.com/stable/package_esp8266com_index.json
arduino-cli core update-index
arduino-cli core install esp8266:esp8266
arduino-cli lib install "Adafruit SSD1306" "Adafruit GFX Library"
exit
```

### Buat perintah `buatbin` (di Termux)
```bash
cat > $PREFIX/bin/buatbin <<'EOF'
#!/data/data/com.termux/files/usr/bin/bash
proot-distro login ubuntu --termux-home -- bash -c '
cd ~ &&
arduino-cli compile -b esp8266:esp8266:generic:eesz=4M1M --output-dir /tmp/out radio &&
cp /tmp/out/radio.ino.bin /sdcard/Download/radio.bin &&
echo "Selesai: Download/radio.bin"'
EOF
chmod +x $PREFIX/bin/buatbin
```
Setiap revisi cukup ketik `buatbin`.

## 4. Upload pertama (lewat kabel)
1. Pasang ESP-12F (belum disolder) di dudukan **ESP-12** pada downloader, lalu tekan agar semua kaki kena pegas.
2. Sambungkan downloader ke HP dengan OTG.
3. Buka ESP8266 Loader, pilih `Download/radio.bin` (alamat 0x0 bila diminta), lalu upload.
4. Jika gagal: tahan FLASH, tekan RST, lepas FLASH, lalu ulangi.

**Jika ESP sudah disolder:** sambungkan GND–GND, TX–TX, RX–RX, 5V0–5V dari downloader ke PCB (dudukan downloader kosong). Jumper IO0 ke GND, cabut-colok daya, upload, lalu lepas jumper.

## 5. Update lewat web
1. HP dan radio berada di WiFi yang sama (atau sambung ke hotspot `Radio-LPTech`).
2. Buka `http://IP-RADIO/update` (hotspot: `http://192.168.4.1/update`). IP dilihat di daftar perangkat router.
3. Masukkan user dan sandi, pilih `radio.bin` pada bagian **Firmware**, lalu tekan **Update Firmware**.
4. Tunggu sampai radio menyala ulang. Jangan cabut daya.

## 6. Alternatif: file .bin dari GitHub
Struktur repo:
```
radio/radio.ino
.github/workflows/build.yml
```
Isi `build.yml`:
```yaml
name: build
on: [push, workflow_dispatch]
jobs:
  bin:
    runs-on: ubuntu-latest
    env:
      URL: https://arduino.esp8266.com/stable/package_esp8266com_index.json
    steps:
      - uses: actions/checkout@v4
      - uses: arduino/setup-arduino-cli@v2
      - run: |
          arduino-cli core update-index --additional-urls $URL
          arduino-cli core install esp8266:esp8266 --additional-urls $URL
          arduino-cli lib install "Adafruit SSD1306" "Adafruit GFX Library"
          arduino-cli compile -b esp8266:esp8266:generic:eesz=4M1M --output-dir out radio
      - uses: actions/upload-artifact@v4
        with:
          name: radio-bin
          path: out/*.bin
```
Langkah:
1. `git add .`, `git commit -m "update radio"`, `git push`.
2. Di browser (sudah login): repo → **Actions** → pilih run bercentang hijau.
3. Di bagian **Artifacts**, unduh **radio-bin**, lalu ekstrak ZIP-nya.
4. Unggah `radio.ino.bin` lewat halaman `/update`.

> Jangan push sandi WiFi asli ke repo publik. Pakai repo private.

## 7. Jika bermasalah
| Masalah | Solusi |
|---|---|
| `radio` tidak ditemukan | Folder dan file harus `~/radio/radio.ino` |
| Gagal menyalin ke Download | Jalankan `termux-setup-storage`, izinkan akses |
| Halaman `/update` tidak terbuka | Cek IP dan WiFi; bila perlu upload ulang lewat kabel |
| Radio restart terus | Cek regulator 3,3 V dan kapasitor 470 µF |

**Penting:** setiap versi program harus tetap memuat bagian `/update`.
