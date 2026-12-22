const LEVELS=[
 ['First Delivery','Drag anywhere to roll. Reach the post office!','d14,8 r l3;d10,5 l3;R6 r l1;d10,5 l3;L6 r l1;d10,6 l2'],
 ['Mind the Gap','Tap the round button to jump','d12,7 l2;g2.5;d9,5 l2 k0,2;g3.5;d8,5 l2;L6 r l1;g3,-.8;d9,4 l2;g4;d8,6 l2'],
 ['Scarf Glider','Hold jump in the air to glide on your scarf','d12,7 l2;g7,-2;d10,6 l3 k0,2;S-7,4;g9,-2;d8,5 l2;R6 l1;d6,5 l1;g9,-1.5;d9,6 l2'],
 ['Bumper Row','Hits squash your parcel. Weave through!','d10,7 l1;d17,9 r b-2,5 b2,5 b0,9 b-2.6,13 b2.6,13 z4;R7 l1;d9,3 l3;d13,8 r k0,1 b-1.9,5 b1.9,5 b0,9 z3;g3;d8,5 l2'],
 ['Ramp and Spring','Arrows speed you up, springs launch you','d10,6 l2;u8,2,5 l2;d7,5 >0,3;g7;d10,5 k0,3 l2;L6 l1;u10,-3,4 l3;d9,6 l1;S7,3.5;d8,5 j0,6,16;g2,3;d9,6 l2'],

 ['Mossy Path','Soft hills ahead. Roll through the forest!','d13,8 l3;n14,6,.8,2 l4;d8,6 k0,3 l1;R7 l1;d13,2.6 l3;d8,6 l2;g3;d8,6 l1;n10,6,.7,1 l2;d6,6 l1'],
 ['Mushroom Hop','Red mushrooms bump you, blue ones launch you','d11,7 l1;d15,8 b-2,4 b2,4 b0,8 b-2.3,12 b2.3,12 z4;d8,5 j0,6,16;g2,3;d9,6 k0,3 l2;L7 l1;n13,5,.9,2 l3;g7,-2;d9,6 l2;S7,4;g4;d8,6 l2'],
 ['Hollow Logs','Roll right through the giant logs','d11,6 l1;d14,5 T l4;d8,6 k0,3 l1;R7 l1;v12,1.8 l3;d7,6 l1;d13,5 T l3;g5,-1;d8,6 k0,2 l2;L7 l1;n10,5,.8,1 l2;d7,6 l1'],
 ['Bee Ferry','The bees will carry your leaf across','d11,6 l1;x5,4,2.6,1 l1;d9,6 k0,3 l2;z4,4,4,.8 l1;d8,5 l1;L7 l1 k0,3.5;y5,4,3,1 l1;d6,5 l1;n12,5,.8,2 l3;S-7,4;g8,-3;d9,6 l2'],
 ['Hedgehog Highway','Hedgehogs are cute, but prickly','d11,6 l1;d11,5 s5.5,1.6,1.4 l2;q8,3 l2;d7,6 k0,3 l1;o4,1 l1;d6,5 l1;R7 l1 k0,3.5;n12,6,.9,2 l3;d11,8 h0,5.5,2.4,1.3 z3;d9,5 s4.5,1.6,1.8 l2;g7,-1;d9,6 k0,3 l2;d10,2.6 l2;d6,6 l1'],

 ['Raft Crossing','Wait for the raft, then roll on','d10,6 l2;x6,4,2.6,1 l1;d9,6 k0,3 l2;z4,4,4,.8 l1;d8,5 l1;R6 l1;d8,4 l2;x5,4,2.6,1.2 l1;d8,6 l2'],
 ['Gust Alley','Lean against the wind on narrow planks','d11,6 l1;d14,2.6 l4;d7,6 k0,3 t2,4;L6 l1;d14,2.3 l4;d6,5 l1;g4;d12,2.5 l3;d7,5 l1'],
 ['Going Up','Ride the lifts to the top, then glide down','d10,6 l1;y5,4,3,1 l1;d9,5 l2 k0,2;y5,4,3,.9 l1;d9,5 l1;S-7,4;d5,5 l1;g10,-3;d10,6 l2;R6 l1;x5,4,2.6,1.1 l1;d8,5 l2'],
 ['Twin Planks','Pick a side. The spinning arm hits hard','d11,6 l1;v12,1.8 l3;d8,6 k0,3 m2,5;R6 l1;v10,1.6 l3;d11,8 h0,5.5,2.4,1.3 z3;g5,-1;d8,5 >0,3;g8;d9,6 l2'],
 ['Storm Front','Everything the wind can throw at you','d10,6 l1;x5,4,2.6,1.2 l1;d9,3 l2;L6 l1 k0,3;d12,2.2 l3;d8,7 h0,4,2.2,-1.5 c2.4,2 c-2.4,6;S7,4;g6,-1;d8,5 k0,2 l1;y5,4,3,1 l1;d6,5 >0,2;g8,-2;d9,6 l2;R6 l1;d12,2.4 l3;d6,6 l1'],

 ['Wet Paint','Rain makes the planks slippery','d13,7 r l2;d12,4 l3;R7 r l1;d12,4 l3;L7 r l1 k0,3;d10,3.4 l2;u8,-2,4 l2;d9,6 r l1;R7 r l1;d10,5 l2'],
 ['Crumble Quay','Cracked planks fall soon after you touch them','d11,6 l1;q10,3 l3;d8,6 k0,3 l1;g3;q8,3 l2;R6 l1;q10,2.8 l3;d8,6 k0,3 t-2,4;g4,-1;q8,2.8 l2;d8,6 l2'],
 ['Merry-Go-Round','The discs turn you with them','d11,6 l1;o4,.9 l1;d8,5 k0,3 l2;o4,-1.1 l1;L6 l1;o3.6,1.3 l1;o3.6,-1.3 l1;d8,6 k0,3 l1;S-7,4;x5,4,2.6,1.1 l1;d8,6 l2'],
 ['Hammer Time','Time your run past the spinning arms','d11,7 l1;d12,8 h0,6,2.6,1.3 z3;d6,5 k0,3 l1;d10,5 s5,1.7,1.6 l2;R7 l1;d18,8 h-1.6,5,2,1.5 h1.6,13,2,-1.5 z4;d6,5 k0,3 m1,4;g5;d10,5 s5,1.7,2 l2;d6,6 l1'],
 ['Downpour','A long, wet delivery','d11,6 l1;q8,3 l2;d8,6 k0,3 l1;o4,1.1 l1;d7,4 l1;L6 l1;z4,4,4,.8 l1;d9,6 k0,3 b-1.4,6 b1.4,6 l1;u8,2,4 l2;d7,5 >0,3;g7;d10,6 k0,3 l1;S7,4;R6 l1;q8,2.8 l2;d8,6 h0,4,2,1.4 z2;d6,6 l1'],

 ['Night Shift','The lamps mark the safe path','d12,6 l2;d10,3 l2;g3;d8,5 k0,3 l2;R6 l1;g5,-1;d9,4 l2;L6 l1;x5,4,2.6,1 l1;d9,5 k0,3 l2;g6,-1;d9,6 l2'],
 ['Lantern Lifts','Up into the dark and back down','d11,6 l1;y5,4,3,1 l1;d8,4 l2 k0,3;L6 l1;y5,4,3,1.1 l1;d8,4 l1;S7,4;g9,-3;d10,6 k0,3 l2;R6 l1;v11,1.7 l3;d8,6 l1;g10,-3;d9,6 l2'],
 ['Clockwork Pier','Discs, arms and a moving raft','d11,6 l1;o4,1.2 l1;d11,8 h0,5.5,2.5,-1.5 z3;d7,5 k0,3 l1;R6 l1;o3.6,-1.4 l1;x5,4,2.6,1.2 l1;d8,6 k0,3 t2,4;q8,2.8 l2;d9,5 s4.5,1.7,2 l2;L6 l1;d8,3 l2;d6,6 l1'],
 ['Ghost Planks','Keep moving or fall into the clouds','d11,6 l1;q12,2.6 l3;d6,5 k0,3 l1;g4;q8,2.4 l2;g3;q8,2.4 l2;L6 l1 k0,3;v10,1.7 l3;d8,6 m2,3 l1;S-7,4;g8,-1;q8,2.6 l2;d8,5 k0,3 >0,6;g9,-1;d9,6 l2'],
 ['Special Delivery','The last parcel. You know every trick now','d12,6 l1;v10,1.7 l3;d11,8 k0,1 h0,6,2.6,1.6 z3;y5,4,3,1 l1;d8,5 >0,4;g8;d9,6 k0,3 l1;R6 l1;q8,2.6 l2;o4,1.3 l1;d8,5 k0,3 t-1,4;S7,4;x5,4,2.6,1.3 l1;d10,5 s5,1.7,2 l2;L6 l1;d8,5 j0,6,16 k0,2;g2,3;d9,8 b-1.8,5 b1.8,5 l2;g10,-3;d10,6 k0,3 l2;u8,2,4 l2;d8,6 l1']
];