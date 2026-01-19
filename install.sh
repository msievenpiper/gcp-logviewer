#!/bin/bash
# Install JSON Log Viewer globally

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="/usr/local/bin"
LINK_NAME="logviewer"

echo "Installing JSON Log Viewer..."

# Check if dist directory exists
if [ ! -d "$SCRIPT_DIR/dist" ]; then
  echo "Building project first..."
  cd "$SCRIPT_DIR"
  npm run build
fi

# Create wrapper script
WRAPPER_SCRIPT="$SCRIPT_DIR/logviewer-wrapper.sh"
cat > "$WRAPPER_SCRIPT" << EOF
#!/bin/bash
# JSON Log Viewer wrapper script

# Resolve symlinks to find the actual script location
SOURCE="\${BASH_SOURCE[0]}"
while [ -h "\$SOURCE" ]; do
  DIR="\$(cd -P "\$(dirname "\$SOURCE")" && pwd)"
  SOURCE="\$(readlink "\$SOURCE")"
  [[ \$SOURCE != /* ]] && SOURCE="\$DIR/\$SOURCE"
done
SCRIPT_DIR="\$(cd -P "\$(dirname "\$SOURCE")" && pwd)"

# Use absolute path to node and index.js
node "\$SCRIPT_DIR/dist/index.js" "\$@"
EOF

chmod +x "$WRAPPER_SCRIPT"

# Create symlink in /usr/local/bin
if [ -L "$INSTALL_DIR/$LINK_NAME" ]; then
  echo "Removing existing symlink..."
  sudo rm "$INSTALL_DIR/$LINK_NAME"
fi

echo "Creating symlink: $INSTALL_DIR/$LINK_NAME -> $WRAPPER_SCRIPT"
sudo ln -s "$WRAPPER_SCRIPT" "$INSTALL_DIR/$LINK_NAME"

echo ""
echo "✓ Installation complete!"
echo ""
echo "You can now run 'logviewer' from anywhere:"
echo "  logviewer sample-log.json"
echo "  cat logs.json | logviewer"
echo ""
echo "To uninstall, run: ./uninstall.sh"
