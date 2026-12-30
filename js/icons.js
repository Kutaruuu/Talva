// The signs on the buttons and weapon slots: plain silhouettes on a 48 by 48 field, all drawn here.
import {SIGN} from './steel.js';
const c=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`,p=d=>`<path d="${d}"/>`,h=d=>`<path fill-rule="evenodd" d="${d}"/>`,l=(d,w=3)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mis=(x,y,s,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0-13q5 5 5 11v10l5 6v4l-6-2H-4l-6 2v-4l5-6V-2q0-6 5-11z"/></g>`;
const D={
 sword:p('M41 4l3 3-3 9-21 21-6-6L35 10z')+p('M9 28l11 11-3 3-4-4-5 6-4-4 6-5-4-4z'),
 great:p('M42 3l3 3-2 11-19 19-9-9L34 8z')+p('M8 23l17 17-3 3-6-6-7 8-6-6 8-7-6-6z')+p('M20 25l3 3 14-15-3-3z'),
 xbow:p('M22 12h4v32h-4z')+l('M4 20C10 9 38 9 44 20',4)+l('M4 20L24 30 44 20',2)+p('M24 2l4 8h-8z'),
 bow:l('M14 4C38 10 38 38 14 44',4)+l('M14 4v40',1.8)+l('M6 24h34',2.6)+p('M46 24l-9-5v10z'),
 book:h('M4 10c8-4 14-3 18 1v30c-4-4-10-5-18-1zM44 10c-8-4-14-3-18 1v30c4-4 10-5 18-1zM33 17l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z'),
 ball:c(24,24,8)+l('M24 4a20 20 0 0 1 20 20M24 44A20 20 0 0 1 4 24',3.4)+l('M10.500 10.500A19 19 0 0 1 14 7.800M37.500 37.500A19 19 0 0 1 34 40.200',3),fist:p('M10 17q0-5 4-5 1-4 5-4 2-3 6-2 3-2 6 0 5 0 5 5v9q4 1 4 6 0 8-6 11v7H16v-7q-6-4-6-11z')+'<path d="M17 13v8M23 11v10M29 12v9M12 27h16q4 0 4-5" fill="none" stroke="#0e1a20" stroke-width="2" stroke-linecap="round"/>',
 horse:h('M14 44c0-9 4-13 4-18l-8 5-5-5 11-14 3-8 5 5c10 1 17 9 17 21v14H26c0-6 5-8 5-13-4 4-9 6-9 13zM21 15a2 2 0 1 0 .1 0z'),
 ...Object.fromEntries(Object.entries(SIGN).map(([k,d])=>['sp_'+k,h(d)])),
 // machines
 gat:p('M3 19h9l3-4h9v3h20v3H24v2h22v3H24v2h20v3H24v3h-9l-3-4H3z')+p('M10 32h9l-3 10H8z'),
 pods:mis(12,24,.86,0)+mis(24,18,.98,0)+mis(36,24,.86,0)+p('M6 40h36v4H6z'),
 beam:p('M6 14h9l5 5v10l-5 5H6z')+p('M23 20.5h23v7H23z')+l('M25 14l8-5M25 34l8 5M36 14l6-4M36 34l6 4',2.6),
 jet:p('M24 3l4 13 3 5 14 11v4l-14-4-2 7 5 4v3l-10-3-10 3v-3l5-4-2-7-14 4v-4l14-11 3-5z'),
 mech:p('M17 5h14l3 5h9l3 7v9l-4 3-4-3v-6l-3-2v9l-3 4 3 5v9h-9v-9l-2-4-2 4v9h-9v-9l3-5-3-4v-9l-3 2v6l-4 3-4-3v-9l3-7h9z'),
 out:p('M6 5h22v8h-5v-3H11v28h12v-3h5v8H6z')+p('M31 14l12 10-12 10v-7H17v-6h14z'),
 bolt2:p('M4 14h20l6 4-6 4H4z')+p('M18 26h20l6 4-6 4H18z')+p('M33 15h11v3.500H33zM4 28.500h11V32H4z'),
 tmis:mis(24,23,1.25,45)+l('M8 34l-3 3M14 40l-3 3',3),
 swarm:mis(33,13,.72,45)+mis(20,15,.62,25)+mis(35,28,.62,65)+mis(16,30,.62,45)+l('M7 40l5-5M8 27l3-4M23 42l4-4',2.6),
 // guns
 pistol:p('M5 13h38v9H27l-2 5h-6l4 14H12L9 24H5z'),
 rev:h('M20 14h25v6H31v7H20l-1 3 4 13H12L9 27l4-10zM22 17.500v6h6v-6z'),
 rifle:p('M2 20h12l3-4h13v-4h3v4h13v4H33v3h-4l3 13-6 2-4-14h-4l-3 8h-5l3-9-13 6z'),
 ar:p('M2 19h10v-1h5v-5h9v5h15v-2h2v2h4v4H36v3h-9l-1 1 2 11-6 1-3-11h-2l-2 7h-5l2-8h-3l-1 3H2z')+c(21.5,9.500,1.8),
 ben:p('M2 21h11v-4h31v4H31v2h11v3H17l-2 3 1 7h-5l-1-7H2z')+p('M18 12h3v4h-3zM39 12h2v4h-2z'),
 shot:p('M2 24l13-8h31v3H31v2h15v3H31v3H18l-4 4H9L4 35z'),
 nade:p('M24.0 2.0L27.6 14.1L34.9 11.0L33.1 18.8L44.7 20.4L34.3 25.8L39.6 33.0L30.7 32.0L31.7 45.1L24.0 34.5L18.4 39.5L17.3 32.0L5.8 34.5L13.7 25.8L6.3 20.9L14.9 18.8L11.1 8.7L20.4 14.1z'),
 mega:h('M24.0 1.0L28.4 11.8L36.2 9.4L35.3 17.5L46.2 20.1L36.8 26.3L40.9 33.8L32.4 34.0L32.0 46.1L24.0 37.0L17.7 41.4L15.6 34.0L4.5 35.3L11.2 26.3L4.8 20.6L12.7 17.5L9.9 7.1L19.6 11.8zM24.0 14.4L26.4 20.8L33.1 21.0L27.8 25.2L29.6 31.8L24.0 28.0L18.4 31.8L20.2 25.2L14.9 21.0L21.6 20.8z'),
 flame:h('M25 2q2 8 9 14t6 15q-2 13-16 14Q9 44 8 31q0-8 7-14 0 6 4 7 5-9 6-22zM24 27q-6 5-6 9t6 5q6-1 6-6 0-3-6-8z'),
 mini:p('M4 14h10v-4h8v4h2v3h21v3H24v3h21v3H24v3h-2v4h-8v-4H4z')+p('M8 32h8l-3 9H6z'),
 plas:p('M3 19l9-6h16l4 4h13v5H32l-4 4h-7l-2 5h-5l1-5h-3l-6 6H2z')+p('M34 25h11v3H34z')+c(20,19,0),
 snipe:p('M2 27l12-5h3v-3h-3v-5h15v5h-3v3h20v3H29l-3 4h-7l-3 6h-5l2-7-9 5z'),
 orb:h('M24 9a15 15 0 1 0 .01 0zM24 17a7 7 0 1 1-.01 0z')+l('M24 2v3M24 43v3M2 24h3M43 24h3',3),
 // the row at the bottom
 sky:p('M24 4l14 15h-8v13H18V19h-8z')+p('M8 37h32v5H8z'),
 fly:p('M24 21Q15 8 2 10q3 5 9 7-2 1-5 1 4 6 13 6l-2 9 7-3 7 3-2-9q9 0 13-6-3 0-5-1 6-2 9-7-13-2-22 11z'),
 map:h('M4 11l13-5 14 5 13-5v31l-13 5-14-5-13 5zM18.500 11v21.500l11 4V15z'),
 tag:h('M24 4q14 1 14 15 0 9-14 25Q10 28 10 19 10 5 24 4zM24 13a6 6 0 1 0 .01 0z'),
 chat:h('M13 6h22q8 0 8 8v14q0 8-8 8H24L13 45q-2 1-2-2v-7q-6-1-6-8V14q0-8 8-8zM15 18.500a3 3 0 1 0 .01 0zM24 18.500a3 3 0 1 0 .01 0zM33 18.500a3 3 0 1 0 .01 0z'),
 crew:c(17,15,8)+p('M2 41q0-15 15-15t15 15z')+c(35,17,6)+p('M31 25q15-1 15 14H36q0-9-5-14z'),
 home:h('M24 5l20 17h-5v20H9V22H4zM19 28v14h10V28z'),
 spin:l('M39 24a15 15 0 1 1-5-11',4.500)+p('M41 5v13H28z'),
 run:c(30,8,5)+l('M12 18l9-4 7 3-6 11 8 5-2 11M22 28l-5 8H8M28 18l5 6 7-1',4.500),
 // state of the machine
 shield:p('M24 4l17 6v13q0 14-17 21Q7 37 7 23V10z'),hull:h('M24 4l17 10v20L24 44 7 34V14zM24 14l-9 5v10l9 5 9-5V19z'),fuel:p('M28 3L10 27h11l-3 18 20-26H26z')};
export const icon=k=>`<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${D[k]||''}</svg>`;
export const names=Object.keys(D);
