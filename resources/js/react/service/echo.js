import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

export function createEcho(token) {

    const host = import.meta.env.VITE_REVERB_HOST;
    const port = Number(import.meta.env.VITE_REVERB_PORT);
    const scheme = import.meta.env.VITE_REVERB_SCHEME;

    const echo = new Echo({
        broadcaster: "reverb",

        key: import.meta.env.VITE_REVERB_APP_KEY,

        wsHost: host,
        wsPort: port,
        wssPort: port,

        forceTLS: scheme === "https",

        enabledTransports: ["ws", "wss"],

        disableStats: true,

        authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
        
        //authEndpoint: "/api/broadcasting/auth",

        auth: {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        },
    });

    return echo;
}



/*
import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

export function createEcho(token) {
    const echo = new Echo({
        broadcaster: "reverb",

        key: import.meta.env.VITE_REVERB_APP_KEY,

        wsHost: import.meta.env.VITE_REVERB_HOST || "localhost",
        //wsHost: import.meta.env.VITE_REVERB_HOST,
        
        wsPort: Number(import.meta.env.VITE_REVERB_PORT) || 6001,

        //wsPort: Number(import.meta.env.VITE_REVERB_PORT) || 443,
        //wssPort: Number(import.meta.env.VITE_REVERB_PORT) || 443,
        
        forceTLS: false,
        // forceTLS: true,

        enabledTransports: ["ws"],
        // enabledTransports: ["ws", "wss"],
       
        disableStats: true,


        authEndpoint: "http://localhost:8001/api/broadcasting/auth",
        // authEndpoint: "https://game.socidoc.org/api/broadcasting/auth",
        auth: {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        },
    });

    return echo;
}

*/