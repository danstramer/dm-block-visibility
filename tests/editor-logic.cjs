const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const filters = {};
const attrs = {one: {className: 'existing exclude-frontend another'}};
const scheduled = [];
let subscriber;
const label = {appendChild(badge) {row.badge = badge;}};
const classSet = new Set();
const row = {
    badge: null,
    classList: {contains: key => classSet.has(key), toggle: (key, value) => value ? classSet.add(key) : classSet.delete(key)},
    getAttribute: () => 'one',
    querySelector: selector => selector === '.dmd-bv-excluded-list-badge' ? row.badge : label
};
const context = {
    window: {requestAnimationFrame: callback => scheduled.push(callback)},
    document: {body: {}, querySelectorAll: () => [row], createElement: () => ({remove() {row.badge = null;}})},
    MutationObserver: class {constructor(callback) {this.callback = callback;} observe() {}},
    console
};
context.window.wp = {
    element: {createElement: (type, props) => ({type, props})},
    hooks: {addFilter: (name, id, callback) => {filters[name] = callback;}},
    data: {select: () => ({getBlockAttributes: id => attrs[id], getBlocks: () => Object.values(attrs)}), subscribe: callback => {subscriber = callback;}},
    domReady: callback => callback()
};
vm.createContext(context);
const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'assets', 'editor.js'), 'utf8');
vm.runInContext(source, context);
function flush() {while (scheduled.length) scheduled.shift()();}
flush();
assert.equal(row.badge.textContent, 'Excluded');
assert(classSet.has('dmd-bv-excluded-list-row'));
const firstBadge = row.badge;
subscriber(); flush(); assert.equal(row.badge, firstBadge);
attrs.one = {className: 'existing'}; subscriber(); flush();
assert.equal(row.badge, null); assert.equal(classSet.size, 0);
attrs.one = {className: 'exclude-frontend-extra'}; subscriber(); flush(); assert.equal(row.badge, null);
attrs.one = {className: '\texclude-frontend\n'}; subscriber(); flush(); assert(row.badge);
const Original = function Original() {};
const Wrapped = filters['editor.BlockListBlock'](Original);
assert.equal(Wrapped({attributes:{className:'exclude-frontend'}, className:'prior'}).props.className, 'prior dmd-bv-excluded-editor-block');
assert.equal(Wrapped({attributes:{className:'exclude-frontend-extra'}, className:'prior'}).props.className, 'prior');
assert.equal(Wrapped({attributes:{}, className:'prior'}).props.className, 'prior');
assert.equal(filters['editor.BlockEdit'], undefined);
const savedFilter = filters['editor.BlockListBlock'];
vm.runInContext(source, context);
assert.equal(filters['editor.BlockListBlock'], savedFilter);
console.log('PASS: exact class tokens, whitespace, wrapper class preservation, List View marking/unmarking, badge deduplication, and duplicate-script guard.');
