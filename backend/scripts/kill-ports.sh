#!/bin/bash
# Kill processes on ports 5002 and 5003

echo "Killing processes on ports 5002 and 5003..."

# Kill port 5002
if lsof -ti:5002 > /dev/null 2>&1; then
  lsof -ti:5002 | xargs kill -9
  echo "✅ Killed process on port 5002"
else
  echo "ℹ️  Port 5002 is free"
fi

# Kill port 5003
if lsof -ti:5003 > /dev/null 2>&1; then
  lsof -ti:5003 | xargs kill -9
  echo "✅ Killed process on port 5003"
else
  echo "ℹ️  Port 5003 is free"
fi

echo "Done!"

