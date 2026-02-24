/*  --------------------------------------------------------------------
    --
    -- Author: Christian Fibich <fibich@technikum-wien.at>
    --
    -- Stadt Wien Kompetenzteam für Drohnentechnik in der Fachhochschulausbildung
    -- Kompetenzfeld Embedded Systems
    -- Fachhochschule Technikum Wien
    --
    --------------------------------------------------------------------
    --
    -- IBUS Encoder C Model
    --
    ------------------------------------------------------------------ */
    

#include <stdint.h>
#include <stdio.h>

void encode_ibus_rc_message(uint8_t buf[32], uint16_t channels[14]) {
    uint16_t csum = 0xffff;

    buf[0] = 0x20;
    buf[1] = 0x40;
    
    for (int ch = 0; ch < 14; ch++) {
        buf[2+ch*2]   = channels[ch] & 0xff;
        buf[2+ch*2+1] = (channels[ch] >> 8) & 0x7;
        
        csum -= buf[2+ch*2];
        csum -= buf[2+ch*2+1];
    }
    
    buf[30] = csum & 0xff;
    buf[31] = (csum >> 8) & 0xff;
}

int main(void) {
    uint8_t buf[32] = {0};

    uint16_t channels[14] = {
        1500,
        1500,
        2000,
        1500,
        1000,
        1000,
        1500,
        1500,
        1500,
        1500,
        1500,
        1500,
        1500,
        2000,
    };
    
    encode_ibus_rc_message(buf, channels);
    for (int i = 0; i < 32; i++) {
        printf("%02x ",buf[i]);
    }
    printf("\n");
}
