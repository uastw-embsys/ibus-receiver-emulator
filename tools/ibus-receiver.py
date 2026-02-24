# --------------------------------------------------------------------
#  --
#  -- Author: Christian Fibich <fibich@technikum-wien.at>
#  --
#  -- Stadt Wien Kompetenzteam für Drohnentechnik in der Fachhochschulausbildung
#  -- Kompetenzfeld Embedded Systems
#  -- Fachhochschule Technikum Wien
#  --
#  --------------------------------------------------------------------
#  --
#  -- IBUS Encoder C Model
#  --
#  ------------------------------------------------------------------

import serial
import argparse
import enum
import struct

class ReceiveState(enum.IntEnum):
    READ_0x20    = 0
    READ_0x40    = 1
    READ_MESSAGE = 2

if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('PORT')
    args = parser.parse_args()
    
    port = serial.Serial(args.PORT,115200)
    
    receiveState = ReceiveState.READ_0x20
    
    port.reset_input_buffer()
    
    while True:
        b = port.read(32)
        if b != b'' and b[0] == 0x20 and b[1] == 0x40:
            payload = b[2:]
            *channels, received_csum = struct.unpack('<'+'H'*15, payload)
            
            calc_csum  = 0xffff
            for b in payload[:-2]:
                calc_csum -= b
                if calc_csum < 0:
                    calc_csum = 0xffff + calc_csum
                
            if received_csum == calc_csum:
                print(dict(enumerate(channels)))
            else:
                print('Receive Error')
        else:
            # shift phase by one byte
            port.read(1)
