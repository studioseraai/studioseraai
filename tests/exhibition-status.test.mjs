import test from 'node:test';
import assert from 'node:assert/strict';
import {eventStatus,orderExhibitions,LIFE_UNFRAMED_ID} from '../lib/gallery/event-status.ts';
const life={id:LIFE_UNFRAMED_ID,title:'LIFE UNFRAMED',starts_at:'2026-12-21T17:00:00+05:00',category:'Current exhibition',venue:'Studio Seraai',description:''};
const past={...life,id:'sm-naqvi-november-2026',starts_at:'2026-11-25T17:00:00+05:00',category:'Past exhibition'};
test('LIFE UNFRAMED remains on view through its verified closing time, then archives',()=>{
 assert.equal(eventStatus(life,Date.parse('2026-12-20T17:00:00+05:00')),'upcoming');
 assert.equal(eventStatus(life,Date.parse('2026-12-24T12:00:00+05:00')),'current');
 assert.equal(eventStatus(life,Date.parse('2026-12-27T20:01:00+05:00')),'past');
 assert.equal(eventStatus(past,Date.parse('2026-12-24T12:00:00+05:00')),'past');
});
test('current exhibitions precede archive history',()=>{
 assert.equal(orderExhibitions([past,life],Date.parse('2026-12-24T12:00:00+05:00'))[0].id,LIFE_UNFRAMED_ID);
});
