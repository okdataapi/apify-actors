// Entry point. What this Actor reads is defined in ./actor.js; the run loop is shared.
import { Actor, log } from 'apify';
import def from './actor.js';
import { runActor } from './lib/runner.js';

await runActor(def, { Actor, log });
