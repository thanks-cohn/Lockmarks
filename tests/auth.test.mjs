import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {verifier,matches} from '../src/password.ts'
import {read,commit} from '../src/store.ts'
test('page authentication and stale writes',async()=>{
 const g=await verifier('first')
 await commit('gate',undefined,g)
 assert(await matches('first',await read('gate')))
 assert(!await matches('wrong',g))
 await assert.rejects(commit('gate',undefined,{}))
 await assert.rejects(commit('gate',g,{},()=>{throw Error('locked')}))
 assert.deepEqual(await read('gate'),g)
})
