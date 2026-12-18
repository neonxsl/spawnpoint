# spawnpoint
a cli for quickly installing and managing minecraft servers. using nodejs with prompts and commander for the ux.

## how to use
- `spawn create` to create a new server, here you can choose the software (between paper and fabric) as well as version of minecraft
- `spawn start [options]` start the server in this terminal (use `-d` or `--detach` for headless)
- `spawn status` shows weather the server is running (or not) and its pid
- `spawn logs [options]` shows the servers console output
- `spawn stop` to gracefully stop the server
- `spawn help [command]`help for a command! 

## installation steps

1. install [Node.js](https://nodejs.org) 20 or newer (the cli uses the built-in `fetch` and `stream/promises`)
2. install Java 21 or newer, bc that's what the Minecraft server itself runs on (duh)
3. clone the repo and install the dependencies:

   ```sh
   git clone https://github.com/neonxsl/spawnpoint
   cd spawnpoint
   npm install
   npm link

## ai declaration
less than 15% of this project is artifically generated (estimated)
heres what tools were used:
- vscode code completion
- claude (for debugging and when really stuck )

made with ❤️ by neonxsl