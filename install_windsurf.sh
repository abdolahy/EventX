#!/bin/bash

# Windsurf Installer (No Sudo Required)
# Works on macOS and Linux

set -e

OS="$(uname -s)"
ARCH="$(uname -m)"
INSTALL_DIR="$HOME/.local"
BIN_DIR="$INSTALL_DIR/bin"
APPS_DIR="$HOME/Applications"

echo "=== Windsurf Installer (No Sudo) ==="
echo "Detected OS: $OS ($ARCH)"
echo ""

# Create directories
mkdir -p "$BIN_DIR"

if [[ "$OS" == "Darwin" ]]; then
    # macOS
    echo "Installing for macOS..."
    
    DMG_URL="https://cdn.codeium.com/latest/Windsurf-darwin-arm64.dmg"
    if [[ "$ARCH" == "x86_64" ]]; then
        DMG_URL="https://cdn.codeium.com/latest/Windsurf-darwin-x64.dmg"
    fi
    
    DMG_FILE="$HOME/Downloads/Windsurf.dmg"
    
    echo "Downloading Windsurf..."
    curl -L "$DMG_URL" -o "$DMG_FILE" --progress-bar
    
    echo "Mounting DMG..."
    MOUNT_POINT=$(hdiutil attach "$DMG_FILE" -nobrowse | grep "Volumes" | awk '{print $3}')
    
    echo "Copying to ~/Applications..."
    mkdir -p "$APPS_DIR"
    cp -R "$MOUNT_POINT/Windsurf.app" "$APPS_DIR/"
    
    echo "Unmounting DMG..."
    hdiutil detach "$MOUNT_POINT" -quiet
    
    rm "$DMG_FILE"
    
    echo ""
    echo "✅ Windsurf installed to: $APPS_DIR/Windsurf.app"
    echo "Launch: open '$APPS_DIR/Windsurf.app'"
    
elif [[ "$OS" == "Linux" ]]; then
    # Linux
    echo "Installing for Linux..."
    
    # Detect architecture
    APPIMAGE_URL="https://cdn.codeium.com/latest/Windsurf-linux-x64.AppImage"
    if [[ "$ARCH" == "aarch64" ]] || [[ "$ARCH" == "arm64" ]]; then
        APPIMAGE_URL="https://cdn.codeium.com/latest/Windsurf-linux-arm64.AppImage"
    fi
    
    APPIMAGE_FILE="$BIN_DIR/windsurf"
    
    echo "Downloading Windsurf AppImage..."
    curl -L "$APPIMAGE_URL" -o "$APPIMAGE_FILE" --progress-bar
    chmod +x "$APPIMAGE_FILE"
    
    # Add to PATH if not already there
    if [[ ":$PATH:" != *":$BIN_DIR:"* ]]; then
        echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$HOME/.bashrc"
        echo "Added $BIN_DIR to PATH in ~/.bashrc"
    fi
    
    # Create desktop entry
    DESKTOP_DIR="$HOME/.local/share/applications"
    mkdir -p "$DESKTOP_DIR"
    
    cat > "$DESKTOP_DIR/windsurf.desktop" << EOF
[Desktop Entry]
Name=Windsurf
Comment=AI-powered IDE
Exec=$BIN_DIR/windsurf
Icon=$BIN_DIR/windsurf.png
Type=Application
Categories=Development;IDE;
Terminal=false
EOF
    
    echo ""
    echo "✅ Windsurf installed to: $BIN_DIR/windsurf"
    echo ""
    echo "To use now, run:"
    echo "  export PATH=\"\$HOME/.local/bin:\$PATH\""
    echo "  windsurf"
    echo ""
    echo "Or restart your terminal and run: windsurf"
    
else
    echo "❌ Unsupported OS: $OS"
    exit 1
fi

echo ""
echo "Installation complete!"
