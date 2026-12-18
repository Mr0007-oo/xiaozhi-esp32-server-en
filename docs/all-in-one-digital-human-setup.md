# All-in-One Digital Human Setup Guide

This guide explains how to deploy a complete digital-human demonstration system on an x86 device, such as a mini PC, industrial computer, or standard desktop. The system provides:
- Automatic startup into a full-screen Kiosk browser displaying a specified web page.
- A background wake-word detection service for voice interaction.

> **Note:** This guide uses an **Intel N100 mini PC (Tianhong QN10-100B4)** as an example. Adapt the steps for other x86 devices, paying attention to differences in network configuration and audio devices.

## Environment

| Item | Description |
|------|------|
| Example hardware | Tianhong QN10-100B4 (Intel N100) |
| Operating system | Ubuntu 24.04 LTS (Noble Numbat) |
| Example user | xz (replace as appropriate) |
| Network | Wi-Fi with a static IP (can be changed to wired if needed) |

## Deployment Steps

1. Initialize the system (change package mirrors and connect to the network).
2. Install the graphical components and Kiosk browser.
3. Configure automatic login and the graphical interface.
4. Deploy the wake-word service (Python environment and microphone).
5. Optimize boot speed and hide startup messages.

---


### Initialize the System (Package Mirrors and Network)

```
sudo cp /etc/apt/sources.list /etc/apt/sources.list.bak

sudo tee /etc/apt/sources.list > /dev/null <<EOF
deb http://mirrors.aliyun.com/ubuntu/ noble main restricted universe multiverse
# deb-src http://mirrors.aliyun.com/ubuntu/ noble main restricted universe multiverse

deb http://mirrors.aliyun.com/ubuntu/ noble-security main restricted universe multiverse
# deb-src http://mirrors.aliyun.com/ubuntu/ noble-security main restricted universe multiverse

deb http://mirrors.aliyun.com/ubuntu/ noble-updates main restricted universe multiverse
# deb-src http://mirrors.aliyun.com/ubuntu/ noble-updates main restricted universe multiverse

deb http://mirrors.aliyun.com/ubuntu/ noble-proposed main restricted universe multiverse
# deb-src http://mirrors.aliyun.com/ubuntu/ noble-proposed main restricted universe multiverse

deb http://mirrors.aliyun.com/ubuntu/ noble-backports main restricted universe multiverse
# deb-src http://mirrors.aliyun.com/ubuntu/ noble-backports main restricted universe multiverse
EOF

echo 'Acquire::ForceIPv4 "true";' | sudo tee /etc/apt/apt.conf.d/99force-ipv4
```


Install the network management utility (skip this if it is already installed).

Bash

```
sudo apt update
sudo apt install network-manager -y
sudo systemctl start NetworkManager
sudo systemctl enable NetworkManager
```


Set the Wi-Fi password and static IP.

> **Reminder:** The Wi-Fi name, password, and IP address in the commands below are examples. Replace them with your own values.

Bash

```
sudo nmcli device wifi connect "MERCURY_1812" password "12345678"

sudo nmcli connection modify "MERCURY_1812" ipv4.addresses "192.168.0.86/24" ipv4.gateway "192.168.0.1" ipv4.dns "8.8.8.8,114.114.114.114" ipv4.method "manual"

sudo nmcli connection up "MERCURY_1812"
```


### Step 1: Install the Core Graphics Components and Browser

This setup follows a minimalist approach: do not install a full desktop environment such as GNOME or KDE. Install only the low-level drivers, the lightweight Openbox window manager, a mouse-hiding utility, and the Chromium browser.

Bash

```
sudo timedatectl set-timezone Asia/Shanghai


sudo apt install net-tools vim fonts-wqy-microhei fonts-wqy-zenhei alsa-utils pulseaudio -y
sudo apt install --no-install-recommends xserver-xorg x11-xserver-utils xinit openbox unclutter -y

wget https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo apt install ./google-chrome-stable_current_amd64.deb -y
rm google-chrome-stable_current_amd64.deb

sudo apt purge snapd -y

```

### Step 2: Configure Automatic Passwordless Login on TTY1

To avoid manually entering a username and password, modify the systemd service so the system automatically logs in as `xz` at startup. The commands below write the configuration directly, avoiding save issues caused by incorrect use of `nano` or `vi`.

**1. Create the configuration directory:**

Bash

```
sudo mkdir -p /etc/systemd/system/getty@tty1.service.d/
```

**2. Add the automatic login rule:**

Bash

```
echo -e "[Service]\nExecStart=\nExecStart=-/sbin/agetty --autologin xz --noclear %I \$TERM" | sudo tee /etc/systemd/system/getty@tty1.service.d/override.conf
```

**3. Reload the service and set the default boot target:**

Bash

```
sudo systemctl daemon-reload
sudo systemctl set-default multi-user.target
```

### Step 3: Automatically Start the Graphical Interface After Login

After automatically logging in, the system defaults to a text console. Configure a script to start the X11 graphical environment immediately after login.

**1. Add the `startx` startup logic:**

Append the startup code directly to your personal environment configuration file:

Bash

```
cat << 'EOF' >> ~/.bash_profile
if [ -z "$DISPLAY" ] && [ "$(fgconsole)" -eq 1 ]; then
    exec startx
fi
EOF
```

**2. Tell `startx` to start Openbox:**

Bash

```
echo "exec openbox-session" > ~/.xinitrc
```

### Step 4: Configure Openbox and the Browser for Kiosk Use

This is the key step: disable screen blanking, hide the mouse, lock the browser into full-screen mode, and use an infinite loop to restart the browser if it closes unexpectedly.

**1. Create the Openbox configuration directory:**

Bash

```
mkdir -p ~/.config/openbox
```

**2. Write the autostart script (`autostart`):**

Copy and run the entire command below to write all the kiosk settings to the file:

Bash

```
cat << 'EOF' > ~/.config/openbox/autostart
# Disable the screen saver
xset -dpms
xset s noblank
xset s off

# Hide the mouse
unclutter -idle 0.1 -root &

# Run Chromium in a loop so it restarts immediately if it crashes or is closed
while true; do
    google-chrome \
        --kiosk \
        --no-first-run \
        --no-default-browser-check \
        --disable-infobars \
        --disable-session-crashed-bubble \
        --disable-translate \
        --disable-external-intent-requests \
        --autoplay-policy=no-user-gesture-required \
        --use-fake-ui-for-media-stream \
        "https://www.douyin.com"
    sleep 2
done &
EOF
```

**3. Disable the `Alt+F4` shortcut:**

To prevent someone from plugging in a keyboard and closing the window, remove Openbox's default system shortcut.

Bash

```
cp /etc/xdg/openbox/rc.xml ~/.config/openbox/
sed -i '/<keybind key="A-F4">/,/<\/keybind>/d' ~/.config/openbox/rc.xml
```

### Step 5: Reboot and Verify the Setup

If you disconnect the network cable or do not need to wait for all network services, disable the network wait services to avoid boot delays.

Bash

```
sudo systemctl mask systemd-networkd-wait-online.service
sudo systemctl mask NetworkManager-wait-online.service
```

Hide startup messages (GRUB).

Bash

```
sudo sed -i 's/GRUB_CMDLINE_LINUX_DEFAULT=.*/GRUB_CMDLINE_LINUX_DEFAULT="quiet loglevel=3 systemd.show_status=false vt.global_cursor_default=0"/g' /etc/default/grub

echo 'GRUB_TIMEOUT_STYLE="hidden"' | sudo tee -a /etc/default/grub
echo 'GRUB_RECORDFAIL_TIMEOUT=0' | sudo tee -a /etc/default/grub

sudo update-grub
```

Set the volume to 100%, then reboot:

Bash

```
amixer -q sset Master 100% unmute
sudo reboot
```

### Deploy the Wake-Word Service

To deploy wake-word detection on the all-in-one device, install a Python environment, upload the project files, configure the Camera microphone, and enable startup at boot.

#### 1. Install Miniconda

```bash
wget https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh
bash Miniconda3-latest-Linux-x86_64.sh -b -p $HOME/miniconda3
~/miniconda3/bin/conda init bash
source ~/.bashrc
rm Miniconda3-latest-Linux-x86_64.sh
```


Configure the shell to automatically initialize the conda environment at login.

```bash
if ! grep -q '.bashrc' ~/.bash_profile; then
    cat << 'EOF' >> ~/.bash_profile

if [ -f ~/.bashrc ]; then
    . ~/.bashrc
fi
EOF
fi
```


#### 2. Create a Python Virtual Environment

```bash
conda create -n test python=3.10 -y
conda activate test
```

If you see a "Terms of Service have not been accepted" error, run:

```bash
conda tos accept --override-channels --channel https://repo.anaconda.com/pkgs/main
conda tos accept --override-channels --channel https://repo.anaconda.com/pkgs/r
```

#### 3. Upload the Project Files

Upload the entire `main/digital-human/` directory from your development machine to `~/digital-human/` on the all-in-one device:

```bash
# Run this on the development machine (replace <DEVICE_IP> with the actual IP address)
scp -r main/digital-human/ xz@<DEVICE_IP>:~/digital-human/
```

#### 4. Install System Dependencies

The wake-word service requires an audio capture library and the ALSA PulseAudio plugin:

```bash
sudo apt install libportaudio2 portaudio19-dev libasound2-plugins -y
```

#### 5. Install Python Dependencies

```bash
cd ~/digital-human/wakeword_runtime
pip install numpy
pip install -r requirements.txt
```

#### 6. Download the Wake-Word Model

The model files are not included in the project and must be downloaded and configured separately. See the "Download the Model" section in [docs/digital-human-wakeword.md](digital-human-wakeword.md).

#### 7. Update the Openbox Autostart Script

Add the PulseAudio and Camera microphone configuration to `autostart`, and change the Chrome URL to the test page.

First, find the Camera microphone's device name in PulseAudio:

```bash
pulseaudio --start
pactl list sources short
```

Find the line containing `USB_Camera` and note the full device name. For example:

```
alsa_input.usb-SN0002_2K_USB_Camera_46435000_P030D00_SN0002-02.mono-fallback
```

Then replace the contents of `autostart` with the following, substituting your actual device name for `TARGET_MIC`:

```bash
cat << 'EOF' > ~/.config/openbox/autostart
# 1. Start the audio service and wait briefly
pulseaudio --start
sleep 1

# 2. Select the Camera microphone (replace with your actual device name)
TARGET_MIC="alsa_input.usb-SN0002_2K_USB_Camera_46435000_P030D00_SN0002-02.mono-fallback"

# 3. Set it as the system's default microphone
pactl set-default-source "$TARGET_MIC"

# 4. Unmute it
pactl set-source-mute "$TARGET_MIC" 0

# 5. Set the volume to 100%
pactl set-source-volume "$TARGET_MIC" 100%

# --- Minimal desktop and browser configuration ---

# Disable the screen saver
xset -dpms
xset s noblank
xset s off

# Hide the mouse
unclutter -idle 0.1 -root &

# Run the browser in a loop so it restarts immediately if it crashes or is closed
while true; do
    google-chrome \
        --kiosk \
        --no-first-run \
        --no-default-browser-check \
        --disable-infobars \
        --disable-session-crashed-bubble \
        --disable-translate \
        --disable-external-intent-requests \
        --autoplay-policy=no-user-gesture-required \
        --use-fake-ui-for-media-stream \
        "http://127.0.0.1:8006/index.html"
    sleep 2
done &
EOF
```

#### 8. Configure the Wake-Word Service to Start at Boot

Create a systemd service file to automatically run the wake-word service at startup.

First, check the current user's UID:

```bash
id -u $(whoami)
```

Then replace `1000` below with the UID you found (the first user is usually 1000):

```bash
sudo tee /etc/systemd/system/digital-human.service << 'EOF'
[Unit]
Description=Digital Human Runtime
After=network.target sound.target

[Service]
Type=simple
User=xz
Environment=XDG_RUNTIME_DIR=/run/user/1000
Environment=PULSE_SERVER=unix:/run/user/1000/pulse/native
WorkingDirectory=/home/xz/digital-human
ExecStartPre=/bin/sleep 10
ExecStart=/home/xz/miniconda3/envs/test/bin/python start.py
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
```

> **Important:**
> - `User=xz` — replace with your actual username.
> - `/run/user/1000` — replace `1000` with your actual UID.
> - Paths in `WorkingDirectory` and `ExecStart` — replace with your actual deployment paths.
> - The PulseAudio environment variables in `Environment` **must be retained**, or the wake-word service and browser cannot use the Camera microphone at the same time.

Enable and start the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable digital-human
sudo systemctl start digital-human
```

#### 9. Common Service Management Commands

```bash
sudo systemctl start digital-human     # Start immediately
sudo systemctl stop digital-human      # Stop
sudo systemctl restart digital-human   # Restart
sudo systemctl status digital-human    # Check status
journalctl -u digital-human -f         # View live logs
```

