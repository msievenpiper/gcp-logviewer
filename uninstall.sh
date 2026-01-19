#!/bin/bash
# Uninstall JSON Log Viewer

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="/usr/local/bin"
LINK_NAME="logviewer"
WRAPPER_SCRIPT="$SCRIPT_DIR/logviewer-wrapper.sh"

echo "Uninstalling JSON Log Viewer..."

# Remove symlink
if [ -L "$INSTALL_DIR/$LINK_NAME" ]; then
  echo "Removing symlink: $INSTALL_DIR/$LINK_NAME"
  sudo rm "$INSTALL_DIR/$LINK_NAME"
else
  echo "No symlink found at $INSTALL_DIR/$LINK_NAME"
fi

# Remove wrapper script
if [ -f "$WRAPPER_SCRIPT" ]; then
  echo "Removing wrapper script: $WRAPPER_SCRIPT"
  rm "$WRAPPER_SCRIPT"
fi

echo ""
echo "✓ Uninstallation complete!"
echo ""
echo "To reinstall, run: ./install.sh"
