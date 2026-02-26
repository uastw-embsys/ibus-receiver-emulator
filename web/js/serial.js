/*
 *  Author: Christian Fibich <fibich@technikum-wien.at>
 *          Stadt Wien Kompetenzteam für Drohnentechnik in der Fachhochschulausbildung
 *          Kompetenzfeld Embedded Systems
 *          Fachhochschule Technikum Wien
 *  
 *  Date:   2026-02-25
 */
var G_port = null;
var G_interval = null;
var G_last = null;
var G_connection_state = 0;

const C_NUM_CHANNELS = 6;

function buttonConnect() {
    if (G_port !== null) {
        disconnect();
        document.getElementById("buttonConnect").innerHTML = "Connect";
    } else {
        connect();
        document.getElementById("buttonConnect").innerHTML = "Disconnect";
    }
}

async function connect() {
    if (typeof navigator.serial === 'undefined') {
        alert("navigator.serial is undefined.\nPlease use a WebSerial compatible browser (e.g., Google Chrome)");
        return;
    }
    
    navigator.serial.getPorts().then((ports) => {
        console.log(ports)
      // Initialize the list of available ports with `ports` on page load.
    });

    const port = await navigator.serial.requestPort();
    console.log(port)

    await port.open({baudRate: 115200});
    console.log("port opened")
    G_interval = setInterval(send_data,8);
    G_port     = port;
}

async function disconnect() {
    if (G_interval) {
        clearInterval(G_interval);
        G_interval = null;
    }
    await G_port.close();
    G_port = null;
}

function resetChannels() {
    for (i = 0; i < C_NUM_CHANNELS; i++) {
        var id_slider = "channel" + i;
        document.getElementById(id_slider).value = 1500;
    }
    adjustChannel();
}

function adjustChannel() {
    for (i = 0; i < C_NUM_CHANNELS; i++) {
        var id_slider = "channel" + i;
        var id_value  = "channel" + i + "_value";
        document.getElementById(id_value).innerHTML = document.getElementById(id_slider).value;
    }
}

async function send_data() {
    const writer = G_port.writable.getWriter();
    const ibus_message = new Uint8Array(32);
    ibus_message[0] = 0x20;
    ibus_message[1] = 0x40;
    
    for (i = 0; i < C_NUM_CHANNELS; i++) {
        var id_slider = "channel" + i;
        ibus_message[2+2*i]   = document.getElementById(id_slider).value & 0xff;
        ibus_message[2+2*i+1] = (document.getElementById(id_slider).value >> 8) & 0xff;
    }
    
    for (i = C_NUM_CHANNELS; i < 14; i++) {
        ibus_message[2+2*i]   = 1500 & 0xff;
        ibus_message[2+2*i+1] = (1500 >> 8) & 0xff;
    }
    
    var csum = 0xffff;
    
    for (i = 2; i < 30; i++) {
        csum -= ibus_message[i];
    }

    ibus_message[30] = csum & 0xff;
    ibus_message[31] = (csum >> 8) & 0xff;

    await writer.write(ibus_message);
    console.log('Sent');
    writer.releaseLock();
}

const url = window.location.search;
const urlParams = new URLSearchParams(url);
console.log(url);
resetChannels();

