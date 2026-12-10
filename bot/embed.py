# The bot is now pulled into the game by the build (src/debug/bot-hook.js includes bot/bot.js).
# Kept so the old command still works: it just rebuilds index.html.
import os,subprocess,sys
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.exit(subprocess.call([sys.executable,os.path.join(root,'build.py')]))
