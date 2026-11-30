# Vue Template Fundamentals

> 

## Vue Template Fundamentals

> **Urutan baca**: #1, #5 dari 82 ([roadmap.sh/vue](https://roadmap.sh/vue)) — seksi 3. Templates (#1) & 10. Event Handling (#5).
> Sebelumnya: — (awal) · Berikutnya: #2 components → [component-registration](/concepts/learning/component-registration) · Peta: [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md)

**Kenapa ada dua halaman tentang template (ini dan template-syntax)?**
Karena ada dua sudut yang sama pentingnya: halaman ini menyoroti *aliran data*
— bagaimana sebuah nilai dari script bisa muncul di layar dan ikut berubah
sendiri (interpolasi, attribute binding, reaktivitas ringkas), sedangkan
[template-syntax](/concepts/learning/template-syntax) merinci *tata bahasanya* — expression apa yang boleh
ditulis, sintaks mana yang valid. Baca halaman ini dulu sebagai pengantar
visual, lalu [template-syntax](/concepts/learning/template-syntax) untuk detail aturan.

Template adalah HTML-based syntax yang dideklarasikan secara declarative untuk mengikat rendered DOM ke component data.

## Compilation Pipeline

```text
┌─────────────┐    ┌──────────────┐    ┌──────────────┐    ┌─────────┐
│  .vue SFC   │ →  │   Compiler   │ →  │Render Function│ →  │Virtual  │
│  Template   │    │              │    │              │    │  DOM    │
└─────────────┘    └──────────────┘    └──────────────┘    └─────────┘
                         ↓
                   Template AST
              (Abstract Syntax Tree)
```

### Peran Compiler

1. **Parse** — Mengubah HTML template menjadi Template AST
2. **Transform** — Optimasi AST (static hoisting, patch flags)
3. **Generate** — Menghasilkan render function JavaScript

## Parse: HTML Template → Template AST

### Apa itu Template AST?

**Abstract Syntax Tree (AST)** adalah representasi tree dari template dalam bentuk data structure. Vue tidak langsung render HTML ke DOM — ia parse dulu menjadi tree of nodes, lalu proses tree tersebut untuk menghasilkan optimized render function.

**Mengapa pakai AST?**

- Validation — tangkap error di compile-time, bukan runtime
- Optimisasi — identifies static vs dynamic nodes
- Portability — AST bisa di-transform ke render function atau bahkan optimized HTML

### Pipeline Parse

```text
HTML string
    ↓
┌───────────────┐
│  Tokenizer    │  Pecah string jadi tokens
└───────┬───────┘
        ↓
   Token List
   [{type, value, ...}]
        ↓
┌───────────────┐
│  AST Builder  │  Konversi tokens → AST nodes
└───────┬───────┘
        ↓
  Template AST
  {type, children, props, ...}
```

### AST Node Types (Vue 3)

Vue 3 menggunakan numeric type constants untuk setiap node:

```text
Type  Constant           Description
────  ─────────────────  ──────────────────────────────────
0     ROOT               Root node (container seluruh AST)
1     ELEMENT            HTML element (<div>, <p>, <button>)
2     TEXT               Static text content
3     COMMENT            HTML comment (<!-- -->)
4     SIMPLE_EXPRESSION  JavaScript expression ({{ expr }})
5     INTERPOLATION      Wrapper untuk simple expression
6     ATTRIBUTE          Static attribute (class="foo")
7     DIRECTIVE          Dynamic directive (v-bind, v-on, v-if)
8     COMPOUND_EXPRESSION Gabungan text + interpolation
9     IF                 v-if block
10    IF_BRANCH          Branch dalam v-if
11    FOR                v-for block
12    TEXT_CALL           Text node (optimized)
13    VNODE_CALL         VNode creation call
```

### Contoh Konkret: Template → AST

**Input template:**

```vue
<div class="container">
  <p>{{ message }}</p>
  <button @click="increment">Count: {{ count }}</button>
</div>
```

**Output AST (simplified):**

```json
{
  "type": 0,
  "children": [
    {
      "type": 1,
      "tag": "div",
      "props": [
        {
          "type": 6,
          "name": "class",
          "value": { "type": 2, "content": "container" }
        }
      ],
      "children": [
        {
          "type": 1,
          "tag": "p",
          "children": [
            {
              "type": 5,
              "content": {
                "type": 4,
                "content": "message",
                "isConstant": false,
                "locations": null
              }
            }
          ]
        },
        {
          "type": 1,
          "tag": "button",
          "props": [
            {
              "type": 7,
              "name": "on",
              "arg": {
                "type": 4,
                "content": "click",
                "isConstant": true
              },
              "exp": {
                "type": 4,
                "content": "increment",
                "isConstant": false
              }
            }
          ],
          "children": [
            {
              "type": 8,
              "children": [
                { "type": 2, "content": "Count: " },
                {
                  "type": 5,
                  "content": {
                    "type": 4,
                    "content": "count",
                    "isConstant": false
                  }
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

**Visualisasi tree:**

```text
RootNode (type: 0)
└── ElementNode (div, class="container")
    ├── ElementNode (p)
    │   └── InterpolationNode (message)
    └── ElementNode (button)
        ├── DirectiveNode (@click = increment)
        └── CompoundExpressionNode
            ├── TextNode ("Count: ")
            └── InterpolationNode (count)
```

### HTML Parser Standar vs Vue Parser

<table>
<thead>
  <tr>
    <th>
      Aspek
    </th>
    
    <th>
      HTML Parser
    </th>
    
    <th>
      Vue Parser
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <strong>
        Input
      </strong>
    </td>
    
    <td>
      HTML string
    </td>
    
    <td>
      Vue template string
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Interpolation
      </strong>
    </td>
    
    <td>
      ❌ Tidak handle <code>
        {{ }}
      </code>
    </td>
    
    <td>
      ✅ Parse <code>
        {{ }}
      </code>
      
       jadi InterpolationNode
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Directives
      </strong>
    </td>
    
    <td>
      ❌ Tidak ada konsep v-*
    </td>
    
    <td>
      ✅ Parse <code>
        v-if
      </code>
      
      , <code>
        v-for
      </code>
      
      , <code>
        v-bind
      </code>
      
      , <code>
        v-on
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Shorthand
      </strong>
    </td>
    
    <td>
      ❌ Tidak ada
    </td>
    
    <td>
      ✅ Desugar <code>
        :
      </code>
      
       → <code>
        v-bind
      </code>
      
      , <code>
        @
      </code>
      
       → <code>
        v-on
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Output
      </strong>
    </td>
    
    <td>
      DOM tree
    </td>
    
    <td>
      AST nodes (type 0-13)
    </td>
  </tr>
  
  <tr>
    <td>
      <strong>
        Validation
      </strong>
    </td>
    
    <td>
      Minimal
    </td>
    
    <td>
      Error untuk invalid expression, missing key, dll
    </td>
  </tr>
</tbody>
</table>

**Contoh desugar:**

```text
Input:           @click="handleClick"
Desugared:       v-on:click="handleClick"

Input:           :class="activeClass"
Desugared:       v-bind:class="activeClass"

Input:           v-slot:header
Desugared:       v-slot:header (sudah full syntax)
```

### Programmatic Compilation

```javascript
import { compile } from 'vue'

const template = `
  <div class="container">
    <p>{{ message }}</p>
    <button @click="increment">Count: {{ count }}</button>
  </div>
`

// Compile template → render function source
const { code, ast, tips, errors } = compile(template, {
  mode: 'module',    // atau 'function'
  hoistStatic: true, // static node hoisting
  prefixIdentifiers: true
})

console.log(code)
// Output:
// import { toDisplayString as _toDisplayString, ... } from "vue"
// export function render(_ctx, _cache) {
//   return (_openBlock(), _createBlock("div", { class: "container" }, [
//     _createVNode("p", null, _toDisplayString(_ctx.message), 1 /* TEXT */),
//     _createVNode("button", { onClick: _ctx.increment },
//       "Count: " + _toDisplayString(_ctx.count), 1 /* TEXT */)
//   ]))
// }

console.log(ast)  // Full AST object (bisa diinspeksi)
console.log(tips) // Compile-time tips
console.log(errors) // Compile-time errors
```

### Flow Lengkap Parse → Render

```text
Template String
    │
    ▼
Tokenizer ──→ [Token, Token, Token, ...]
    │
    ▼
AST Builder ──→ RootNode
    │              └── ElementNode
    │                    ├── AttributeNode
    │                    ├── TextNode
    │                    ├── InterpolationNode
    │                    └── ...
    ▼
AST Validation ──→ Error if invalid
    │
    ▼
Transform ──→ Patch flags, static hoisting
    │
    ▼
Code Generation ──→ render function (JavaScript)
    │
    ▼
Runtime: render() → VNodes → Virtual DOM → Real DOM
```

## Transform: Optimasi AST

Setelah AST dibentuk, Vue 3 melakukan **transform pass** untuk mengoptimasi AST sebelum generate render function. Transformasi ini adalah kunci performa Vue 3 dibandingkan Vue 2.

### Apa yang Dilakukan Transform?

```text
Template AST (raw)
    │
    ├── 1. Static Hoisting
    │       Angkat node statis keluar render scope
    │
    ├── 2. Patch Flagging
    │       Tandai apa yang berubah pada setiap dynamic node
    │
    ├── 3. Tree Flattening
    │       Flatten template tree untuk efficient diffing
    │
    ├── 4. Block Tree Collection
    │       Kumpulkan dynamic nodes ke dalam blocks
    │
    └── 5. v-once / v-memo Handling
            Handle one-time render dan memoization
    │
    ▼
Optimized AST
```

### 1. Static Hoisting

Node yang **tidak mengandung data reactive** diangkat keluar render function, dibuat hanya sekali.

**Sebelum optimasi:**

```javascript
// Setiap render, semua node dibuat ulang
function render(ctx) {
  return createVNode('div', null, [
    createVNode('p', null, 'Static text'),        // ← selalu baru
    createVNode('p', null, ctx.dynamic),           // ← dynamic
    createVNode('p', null, 'Static text 2'),       // ← selalu baru
    createVNode('img', { src: ctx.imageUrl }),      // ← dynamic
  ])
}
```

**Setelah static hoisting:**

```javascript
// Static nodes dihoist → dibuat sekali saat component mount
const _hoisted_1 = createVNode('p', null, 'Static text')
const _hoisted_2 = createVNode('p', null, 'Static text 2')

function render(ctx) {
  return createVNode('div', null, [
    _hoisted_1,                                    // ← re-use
    createVNode('p', null, ctx.dynamic),           // ← tetap baru
    _hoisted_2,                                    // ← re-use
    createVNode('img', { src: ctx.imageUrl }),      // ← tetap baru
  ])
}
```

**Template yang menghasilkan hoisting:**

```vue
<template>
  <div>
    <!-- STATIC: tidak ada reactive data, dihoist -->
    <p>I am static</p>
    <footer>© 2026 Vue Wiki</footer>

    <!-- DYNAMIC: mengandung data reactive, tetap di render -->
    <p>{{ message }}</p>

    <!-- STATIC: attribute juga statis -->
    <img src="/logo.png" alt="Logo">

    <!-- DYNAMIC: attribute bind reactive -->
    <img :src="imageUrl" :alt="imageAlt">
  </div>
</template>
```

**Kriteria node yang dihoist:**

- Tidak mengandung `{{ }}` interpolation
- Tidak mengandung `v-bind` / `:` dynamic attribute
- Tidak mengandung `v-if` / `v-for` directive
- Tidak mengandung component reference
- Text content statis

### 2. Patch Flagging

Setiap dynamic node diberi **patch flag** (bitmask) yang memberitahu runtime **apa yang perlu di-patch**. Vue 3 tidak perlu diff seluruh tree — ia hanya memeriksa bagian yang ditandai.

```text
Patch Flag Constants (vue/src/shared/patchFlags.ts):

  TEXT                  = 1         // text content berubah
  CLASS                 = 2         // class binding berubah
  STYLE                 = 4         // style binding berubah
  PROPS                 = 8         // non-class/style props berubah
  FULL_PROPS            = 16        // dynamic key props (v-bind objek)
  NEED_HYDRATION        = 32        // needs hydration (SSR)
  STABLE_FRAGMENT       = 64        // stable fragment (v-for tanpa key)
  KEYED_FRAGMENT        = 128       // keyed fragment (v-for + key)
  UNKEYED_FRAGMENT      = 256       // unkeyed fragment
  NEED_PATCH            = 512       // non-prop node ref
  DYNAMIC_SLOTS         = 1024      // dynamic slots
  HOISTED               = -1        // static, skip patching
  BAIL                  = -2        // bail out of optimization
```

**Contoh patch flags dalam render function:**

```vue
<!-- Template -->
<template>
  <div>
    <p class="title">{{ text }}</p>
    <p :class="className">{{ text }}</p>
    <p :style="{ color: textColor }">{{ text }}</p>
    <p v-bind="{ id: dynamicId, class: 'base' }">{{ text }}</p>
  </div>
</template>
```

```javascript
// Render function output
function render(ctx) {
  return createVNode('div', null, [
    // Flag: 1 (TEXT) — hanya text yang di-patch
    createVNode('p', { class: "title" }, ctx.text, 1 /* TEXT */),

    // Flag: 3 (TEXT | CLASS) — text + class di-patch
    createVNode('p', { class: ctx.className }, ctx.text, 3 /* TEXT | CLASS */),

    // Flag: 5 (TEXT | STYLE) — text + style di-patch
    createVNode('p', { style: { color: ctx.textColor } }, ctx.text, 5 /* TEXT | STYLE */),

    // Flag: 9 (TEXT | PROPS) — text + props di-patch
    createVNode('p', { id: ctx.dynamicId, class: 'base' }, ctx.text, 9 /* TEXT | PROPS */),
  ])
}
```

**Visualisasi bitmask:**

```text
Flag = 1  (0b0001) → TEXT
Flag = 2  (0b0010) → CLASS
Flag = 4  (0b0100) → STYLE
Flag = 8  (0b1000) → PROPS

Flag = 3  (0b0011) → TEXT + CLASS
Flag = 5  (0b0101) → TEXT + STYLE
Flag = 9  (0b1001) → TEXT + PROPS
Flag = 12 (0b1100) → CLASS + STYLE
```

**Benefit:** Runtime hanya check flag, bukan melakukan full diff:

```javascript
// Runtime patch logic (simplified)
function patchElement(oldVNode, newVNode) {
  const flags = newVNode.patchFlag

  if (flags & TEXT)    patchText(oldVNode, newVNode)     // update text
  if (flags & CLASS)   patchClass(oldVNode, newVNode)    // update class
  if (flags & STYLE)   patchStyle(oldVNode, newVNode)    // update style
  if (flags & PROPS)   patchProps(oldVNode, newVNode)    // update props

  // Jika HOISTED (-1) → skip entirely!
}
```

### 3. Tree Flattening

Template tree di-flatten menjadi **flat array** untuk mempercepat diffing. Vue tidak perlu traverse tree secara rekursif.

```text
Before flattening (nested tree):
  div
    ├── p
    │   └── "text"
    ├── div
    │   ├── span
    │   │   └── "nested"
    │   └── p
    │       └── "deep"
    └── p
        └── "text"

After flattening (flat array):
  [p, div, span, p, p]  ← all at one level
```

### 4. Block Tree Collection

Vue 3 mengumpulkan semua dynamic nodes ke dalam **blocks**. Setiap block memiliki array flat children yang hanya berisi dynamic nodes.

```vue
<!-- Template -->
<template>
  <div>
    <!-- Block root -->
    <p>{{ msg }}</p>
    <div>
      <span>static</span>
    </div>
    <p>{{ count }}</p>
  </div>
</template>
```

```javascript
// Render function dengan block
function render(ctx) {
  // Block: children hanya berisi dynamic nodes
  return (_openBlock(), _createBlock("div", null, [
    _createVNode("p", null, ctx.msg, 1 /* TEXT */),
    // ^--- dynamic node, included in block
    // <span>static</span> TIDAK ada di sini — sudah dihoist
    _createVNode("p", null, ctx.count, 1 /* TEXT */)
    // ^--- dynamic node, included in block
  ]))
}
```

**Block tree structure:**

```text
BlockTree {
  type: 'block',
  children: [
    { type: 'element', tag: 'div', children: [
        // Hanya dynamic nodes:
        { type: 'vnode', patchFlag: 1, content: 'msg' },
        { type: 'vnode', patchFlag: 1, content: 'count' }
    ]}
  ]
}

Static nodes di-cache terpisah, tidak masuk block children.
```

### 5. v-once / v-memo Handling

```vue
<!-- v-once: render sekali, tidak pernah update -->
<p v-once>{{ expensiveComputation }}</p>

<!-- v-memo: hanya update saat dependencies berubah -->
<div v-for="item in list" :key="item.id" v-memo="[item.selected]">
  <p>{{ item.name }}</p>
  <p>{{ item.selected ? 'Selected' : 'Not selected' }}</p>
</div>
```

```javascript
// v-once dalam render function: subtree di-evaluasi saat render pertama,
// lalu hasilnya di-cache — runtime skip patching pada update berikutnya.
// (Compiler meng-inline hasilnya; tidak ada patch flag khusus untuk v-once.)
function render(ctx) {
  return createBlock('div', null, [
    _hoisted_1 // vnode cache untuk <p v-once> — identik di semua render berikutnya
  ])
}

// v-memo: wrapper dengan dependency check
function render(ctx) {
  return createBlock('div', null, [
    _withMemo(
      [item.value.selected],           // dependencies
      () => createVNode('p', null, item.value.name),
      memoId,                          // unique id
      false                            // dirty flag
    )
  ])
}
```

## Generate: Render Function Output

Tahap terakhir: AST yang sudah dioptimasi di-convert menjadi **JavaScript render function**.

### Output Types

Vue bisa menghasilkan dua format render function:

```text
1. Module mode (recommended)
   - Menggunakan ES module import/export
   - Compatible dengan build tools (Vite, Webpack)

2. Function mode
   - Menghasilkan function string
   - Cocok untuk runtime compilation
   - Lebih besar bundle size
```

### Module Mode (Build-time)

```javascript
// Input template
`<div class="container"><p>{{ msg }}</p></div>`

// Output render function (module mode)
import { createElementVNode as _createElementVNode,
         toDisplayString as _toDisplayString,
         openBlock as _openBlock,
         createBlock as _createBlock } from "vue"

export function render(_ctx, _cache) {
  return (_openBlock(), _createBlock("div", { class: "container" }, [
    _createElementVNode("p", null, _toDisplayString(_ctx.msg), 1 /* TEXT */)
  ]))
}

// Production build (minified)
// import{openBlock as e,createBlock as t,createElementVNode as n,toDisplayString as o}from"vue"
// export function r(r,a){return e(),t("div",{class:"container"},[n("p",null,o(r.msg),1)])}
```

### Function Mode (Runtime)

```javascript
// Input template
const template = `<div><p>{{ msg }}</p></div>`

// Compile
const { code } = compile(template, { mode: 'function' })

// Output
`function render(_ctx, _cache) {
  return (_openBlock(), _createBlock("div", null, [
    _createElementVNode("p", null, _toDisplayString(_ctx.msg), 1)
  ]))
}`

// Runtime: create component dari compiled function
import { createApp } from 'vue'
const app = createApp({ render: compiledRenderFunction })
app.mount('#app')
```

### Perbedaan Mode

```text
Module Mode:
  ✅ Smaller bundle (import helpers)
  ✅ Tree-shaking compatible
  ✅ Used by default in .vue SFC
  ✅ Best for production

Function Mode:
  ✅ No build step needed
  ✅ Dynamic templates possible
  ❌ Larger bundle (+15KB for full compiler)
  ❌ No tree-shaking
  ❌ Worse performance
```

### Generated Helpers

Vue 3 meng-import helpers dari `'vue'` package:

```javascript
// Generated imports
import {
  openBlock,           // Buka tracking scope
  createBlock,         // Buat block VNode
  createElementVNode,  // Buat element VNode (optimized)
  toDisplayString,     // Konversi value ke display string
  normalizeClass,      // Normalisasi class binding
  normalizeStyle,      // Normalisasi style binding
  normalizeProps,      // Normalisasi props object
  withCtx,             // Bind context ke handler
  renderList,          // Helper untuk v-for
  renderSlot,          // Helper untuk slot
  createVNode,         // Buat VNode
  Fragment,            // Fragment type constant
  withDirectives,      // Attach directives ke VNode
  resolveDirective,    // Resolve directive instance
  createComment,       // Buat comment VNode
} from "vue"
```

### Render Function Anatomy

```javascript
function render(_ctx, _cache) {
  // _ctx    = component instance (reactive proxy)
  // _cache  = compiled filters/memos cache

  // openBlock: mulai tracking dynamic nodes
  return (_openBlock(), _createBlock("div", { class: "container" }, [
    // Static node (hoisted)
    _hoisted_1,

    // Dynamic text node
    _createElementVNode("p", null, _toDisplayString(_ctx.message), 1 /* TEXT */),

    // Dynamic element with props
    _createElementVNode("button", {
      onClick: _cache[0] || (_cache[0] = ($event) => (_ctx.increment()))
    }, "Count: " + _toDisplayString(_ctx.count), 1 /* TEXT */),

    // v-if conditional (createBlock)
    (_ctx.show)
      ? (_openBlock(), _createBlock("div", { key: 0 }, "Conditional content"))
      : _createCommentVNode("v-if", true),

    // v-for list (renderList)
    (_openBlock(true), _createBlock(Fragment, null, _renderList(_ctx.items, (item) => {
      return (_openBlock(), _createBlock("div", { key: item.id }, item.name))
    }), 128 /* KEYED_FRAGMENT */))
  ]))
}
```

### Flow Lengkap: Source → Runtime

```text
.vue SFC Template
    │
    ▼
[PARSE]
    Tokenizer ──→ Token List
         │
    AST Builder ──→ Template AST (raw)
         │
    Validation ──→ Error messages (if any)
    │
    ▼
[TRANSFORM]
    Static Hoisting ──→ Hoisted nodes array
         │
    Patch Flagging ──→ Patch flags on dynamic nodes
         │
    Tree Flattening ──→ Flat children array
         │
    Block Collection ──→ Block tree structure
         │
    v-once/v-memo ──→ Memo wrappers
    │
    ▼
[GENERATE]
    AST ──→ JavaScript code string
         │
    Mode selection (module/function)
         │
    Helper imports ──→ import { openBlock, ... } from 'vue'
         │
    Render function ──→ export function render(_ctx, _cache) { ... }
    │
    ▼
[RUNTIME]
    render() ──→ VNodes (Virtual DOM)
         │
    patch() ──→ Diff VNodes
         │
    update() ──→ Apply to Real DOM
```

## Text Interpolation

Menggunakan `{{ }}` untuk menampilkan reactive data:

```vue
<script setup>
import { ref } from 'vue'

const message = ref('Hello Vue 3!')
const count = ref(42)
</script>

<template>
  <!-- Basic -->
  <p>{{ message }}</p>

  <!-- JavaScript expression -->
  <p>{{ count + 1 }}</p>
  <p>{{ count > 0 ? 'Positive' : 'Zero' }}</p>
  <p>{{ message.split('').reverse().join('') }}</p>
</template>
```

### Expression Rules

<table>
<thead>
  <tr>
    <th>
      Diperbolehkan
    </th>
    
    <th>
      Tidak Diperbolehkan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Ternary expressions
    </td>
    
    <td>
      <code>
        if
      </code>
      
      /<code>
        else
      </code>
      
       statements
    </td>
  </tr>
  
  <tr>
    <td>
      Method calls
    </td>
    
    <td>
      Variable declarations
    </td>
  </tr>
  
  <tr>
    <td>
      Arithmetic operators
    </td>
    
    <td>
      <code>
        for
      </code>
      
      /<code>
        while
      </code>
      
       loops
    </td>
  </tr>
  
  <tr>
    <td>
      Property access
    </td>
    
    <td>
      Assignment expressions
    </td>
  </tr>
  
  <tr>
    <td>
      Global functions (terbatas)
    </td>
    
    <td>
      Side effects
    </td>
  </tr>
</tbody>
</table>

## Attribute Binding

### Basic Binding

```vue
<template>
  <!-- Full syntax -->
  <div v-bind:id="dynamicId">Content</div>

  <!-- Shorthand (recommended) -->
  <img :src="imageUrl" :alt="imageAlt">

  <!-- Boolean attribute -->
  <button :disabled="isDisabled">Click</button>
</template>
```

### Boolean Attribute Behavior (Vue 3)

```text
true   → attribute rendered (tanpa value)
false  → attribute removed
null   → attribute removed
undefined → attribute removed
```

### Object Syntax

```vue
<template>
  <div v-bind="{ id: 'foo', class: 'bar', 'data-id': 1 }">
    Multiple attributes sekaligus
  </div>
</template>
```

## Reactive Data Flow

```text
┌─────────────────────────────────────────────┐
│                Component                     │
│                                              │
│  ref() ──→ Template ──→ DOM                  │
│    ↑         │         (auto-update)          │
│    │         │                                │
│    └─────────┘ (two-way: v-model)            │
│                                              │
│  Event ──→ Method ──→ Mutate ref ──→ Re-render│
└─────────────────────────────────────────────┘
```

### Three Reactivity Levels

1. **Single component** — `ref()`, `reactive()`
2. **Parent → Child** — `props`
3. **Child → Parent** — `$emit`, `v-model`
4. **Deep sharing** — `provide/inject`

## Template Expression Scope

Template expressions hanya bisa mengakses **component scope**:

```vue
<script setup>
import { ref } from 'vue'

const message = ref('Hello')
const items = ref([1, 2, 3])
</script>

<template>
  <!-- ✅ Access component data -->
  <p>{{ message }}</p>
  <p>{{ items.length }}</p>

  <!-- ❌ Cannot access global scope -->
  <!-- <p>{{ window.location }}</p> -->

  <!-- ❌ Cannot have side effects -->
  <!-- <p>{{ console.log('debug') }}</p> -->
</template>
```

## Key Takeaways

### Compilation Pipeline

1. **Parse** — Template → AST (tokenizer → AST builder → validation)
2. **Transform** — AST optimization (hoisting, patch flags, flattening, blocks)
3. **Generate** — AST → render function (module mode or function mode)

### Parse

1. AST nodes have 14 type constants (0-13)
2. Vue parser desugars shorthand (`:` → `v-bind`, `@` → `v-on`)
3. `compile()` API bisa digunakan programmatic

### Transform

1. **Static hoisting** — node statis dibuat sekali, di-reuse
2. **Patch flags** — bitmask menandai apa yang berubah (TEXT=1, CLASS=2, STYLE=4, PROPS=8)
3. **Tree flattening** — flat array untuk efficient diffing
4. **Block tree** — dynamic nodes dikumpulkan ke blocks

### Generate

1. **Module mode** — ES imports, tree-shakeable, recommended
2. **Function mode** — runtime compilation, larger bundle
3. **Helpers** — `openBlock`, `createBlock`, `toDisplayString`, dll

### Runtime

1. Templates adalah **declarative** — tidak imperative
2. `{{ }}` hanya untuk **expressions**, bukan statements
3. `v-bind` menghubungkan **attribute DOM** ke **reactive data**
4. Boolean attributes di-handle otomatis oleh Vue
5. Template scope terbatas pada **component scope**

## Catatan Nuxt / SSR

- Di Nuxt, semua SFC (`*.vue`) dikompilasi oleh Vite lewat `@vitejs/plugin-vue` pada saat dev/build — template **tidak pernah** dikompilasi di browser. Artinya full runtime compiler tidak ikut ke bundle, dan semua optimasi compile-time (static hoisting, patch flags, block tree) aktif penuh.
- Render output untuk SSR dihasilkan oleh `vue/server-renderer` (`renderToString`, streaming API) dari app yang dibuat dengan `createSSRApp`. Lihat [template-compilation](/concepts/learning/template-compilation) bagian SSR untuk detail alurnya.
- Patch flags dan tree flattening juga mempercepat **SSR hydration**: hydrasi satu elemen bisa mengambil fast path berdasarkan patch flag-nya, dan hanya block nodes + dynamic descendants yang di-traverse — partial hydration di level template.
- Nuxt mendukung rendering mode universal, client-only (`ssr: false`), hybrid (route rules), dan edge-side rendering; semuanya tetap berdiri di atas pipeline kompilasi template yang sama.
- Untuk pola server components / islands di Nuxt, render function hasil kompilasi dijalankan di server lalu hasil HTML-nya di-embed — prinsip parse/transform/generate di halaman ini tetap berlaku.

## Pitfall / Kesalahan Umum

### 1. Memakai API compiler di runtime tanpa perlu

```javascript
// ❌ Menarik compile() ke client bundle hanya untuk satu template dinamis
import { compile } from 'vue'
const { code } = compile(userTemplate)
// Bundle membawa full compiler (~14kb min+gz) dan render function
// dievaluasi via new Function() — lebih lambat, no CSP-safe, no tree-shaking
```

```javascript
// ✅ Fix: kompilasi di build time; di runtime hanya pakai render function
// hasil kompilasi. Untuk input user yang benar-benar dinamis, pertimbangkan
// sandbox/komponen terpisah, atau terima trade-off runtime compiler secara sadar.
```

Kompilasi adalah pekerjaan build tool (`@vitejs/plugin-vue`, `vue-loader`). `compile()` dari `'vue'` ada untuk kasus langka (template builder, CMS) — bukan default.

### 2. Template ref vs timing kompilasi

```vue
<script setup>
import { ref, onMounted } from 'vue'

const el = ref(null)

console.log(el.value) // null — ref belum terisi

onMounted(() => {
  console.log(el.value) // <div> — DOM sudah dibuat
})
</script>

<template>
  <div ref="el"></div>
</template>
```

Kompilasi **tidak** "meresolve" ref ke elemen; compiler hanya menghasilkan kode yang melewatkan string ref ke runtime, dan runtime mengisinya setelah DOM dibuat (mount). Mengakses `ref.value` di scope setup sebelum mount selalu `null`. Di Vue 3.5+, gunakan `useTemplateRef()` untuk ref yang lebih eksplisit.

### 3. Template expressions BUKAN sandbox keamanan

Banyak yang mengira ekspresi `{{ }}` dijalankan di "sandbox". Kenyataannya: compiler hanya membatasi **bentuk sintaks** (ekspresi, bukan statements — tidak ada `if`/`for`/deklarasi variabel), tapi hasilnya tetap JavaScript biasa yang dievaluasi dengan akses ke scope component:

```vue
<!-- ❌ Bukan "ditolak compiler" sebagai keamanan — ini buruk karena side effect,
      bukan karena tidak bisa dieksekusi -->
<p>{{ window.location.href }}</p> <!-- secara sintaks valid, tapi anti-pattern -->
```

Implikasi: **jangan pernah menyisipkan konten user mentah ke template string yang dikompilasi** (risiko injection). Template = code, bukan data. Untuk data, pakai binding biasa (`{{ data }}`, `:href="url"`).

### 4. Mengira render function selalu lebih cepat

Faktanya sebaliknya untuk sebagian besar kasus: **template** mendapat optimasi compile-time yang tidak bisa diberikan compiler ke render function tulisan tangan — static hoisting, patch flags, block tree, condensing static vnode jadi `innerHTML`. Render function hand-written dianggap `BAIL` (turun ke full diff) dan kehilangan hint:

```javascript
// ❌ "Lebih dekat ke metal" tidak berarti lebih cepat:
// tanpa patch flags, runtime harus diff props satu per satu
return h('div', { class: cls }, [h('p', null, msg)])

// ✅ Template yang setara mendapat patch flags & hoisting otomatis
// <div :class="cls"><p>{{ msg }}</p></div>
```

Render function (atau JSX) tepat hanya untuk komponen yang butuh logika rendering sangat dinamis — bukan sebagai "optimasi". Lihat [template-compilation](/concepts/learning/template-compilation) untuk perbandingan build-time vs runtime.

### 5. Penyalahgunaan `v-once` / `v-memo`

```vue
<!-- ❌ v-once pada data yang masih berubah: UI membeku selamanya -->
<p v-once>{{ livePrice }}</p>

<!-- ❌ v-memo dengan deps terlalu luas: sama saja dengan tidak ada -->
<li v-for="item in list" :key="item.id" v-memo="[item]">…</li>

<!-- ✅ v-memo dengan deps minimal dan spesifik -->
<li v-for="item in list" :key="item.id" v-memo="[item.selected]">…</li>
```

`v-once` = komitmen "tidak pernah update" (cocok untuk data statis sekali baca seperti timestamp render pertama). `v-memo` = skip patch **hanya jika** seluruh array deps identik (perbandingan shallow `===`) — kalau isinya object baru tiap render, ia tidak pernah match dan percuma. Keduanya berguna, tapi melanggar kontrak reaktivitas dengan sengaja; pastikan UI memang tidak perlu menampilkan update terbaru. Lihat juga performa di [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals).

### 6. Hydration mismatch dari render non-deterministik

```vue
<script setup>
// ❌ Server dan client menghasilkan nilai berbeda → hydration mismatch
const now = Date.now()
const id = Math.random().toString(36).slice(2)
</script>

<template>
  <p>{{ now }}</p>
</template>
```

```vue
<script setup>
import { ref, onMounted } from 'vue'
// ✅ Tunda nilai non-deterministik sampai client
const now = ref(null)
onMounted(() => { now.value = Date.now() })
</script>

<template>
  <p>{{ now ?? '…' }}</p>
  <!-- atau bungkus dengan <ClientOnly> di Nuxt -->
</template>
```

SSR merender HTML di server; hydration mencocokkan DOM yang ada dengan vnode yang dirender ulang di client. Output yang berbeda memicu warning "Hydration mismatch" dan di sebagian kasus merusak subtree. Solusi: jaga render deterministik, pindahkan akses `window`/`Date` ke `onMounted`, atau pakai `<ClientOnly>` / `data-allow-mismatch` untuk kasus yang disengaja. Lihat [template-compilation](/concepts/learning/template-compilation) bagian SSR.

### 7. Salah baca patch flags saat membaca output compiler

Patch flags adalah **bitmask yang di-OR**, bukan angka tunggal yang berdiri sendiri:

```text
TEXT | CLASS = 1 | 2 = 3   ← jangan kira "3" adalah constant bernama
TEXT | PROPS = 1 | 8 = 9
CLASS | STYLE = 2 | 4 = 6
```

Komentar di output compiler (`/* TEXT | CLASS */`) menunjukkan gabungan flag. Nilai negatif (`HOISTED = -1`, `BAIL = -2`) adalah penanda khusus: `-1` = node statis (skip patch total), `-2` = optimizer menyerah (full diff).

## Perbandingan

<table>
<thead>
  <tr>
    <th>
      Optimasi
    </th>
    
    <th>
      Level
    </th>
    
    <th>
      Tanda di output compile
    </th>
    
    <th>
      Kapan dipakai
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Static Hoisting
    </td>
    
    <td>
      Node statis penuh
    </td>
    
    <td>
      <code>
        HOISTED = -1
      </code>
      
      , dipindah ke luar blok
    </td>
    
    <td>
      Elemen statis tanpa binding (logo, divider)
    </td>
  </tr>
  
  <tr>
    <td>
      Patch Flags
    </td>
    
    <td>
      Per-binding
    </td>
    
    <td>
      Komentar <code>
        /* TEXT | CLASS | PROPS */
      </code>
      
       + argumen ke-3 <code>
        h()
      </code>
    </td>
    
    <td>
      Default semua node yang punya binding dinamis
    </td>
  </tr>
  
  <tr>
    <td>
      Tree Flattening / Block Tree
    </td>
    
    <td>
      Per-blok
    </td>
    
    <td>
      Array <code>
        children
      </code>
      
       diratakan, <code>
        dynamicChildren
      </code>
      
       terkumpul
    </td>
    
    <td>
      Selalu aktif; menang <code>
        v-if
      </code>
      
      /<code>
        v-for
      </code>
      
       di dalam blok
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-once
      </code>
    </td>
    
    <td>
      Sub-tree
    </td>
    
    <td>
      Node di-cache, patch dilewati
    </td>
    
    <td>
      Konten yang diketahui tidak pernah berubah
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        v-memo
      </code>
    </td>
    
    <td>
      Sub-tree + deps
    </td>
    
    <td>
      Cache manual per array deps
    </td>
    
    <td>
      List besar yang hampir statis (bandingkan <code>
        [[reactivity-fundamentals]]
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        [[async-components]]
      </code>
      
       / Suspense
    </td>
    
    <td>
      Komponen
    </td>
    
    <td>
      Tidak terlihat di AST — keputusan runtime
    </td>
    
    <td>
      Komponen berat/rarely used, code splitting
    </td>
  </tr>
</tbody>
</table>

Aturan praktis: compiler sudah mengoptimalkan secara otomatis (hoisting + patch
flags) — jangan mengganti otomasi itu dengan optimasi manual kecuali profil
menunjukkan bottleneck. Perbandingan dengan cara kerja di level render function:
lihat [template-compilation](/concepts/learning/template-compilation) (praktis) vs halaman ini (internals).

## Quick Reference

### Tiga Tahap Compile

<table>
<thead>
  <tr>
    <th>
      Tahap
    </th>
    
    <th>
      Input
    </th>
    
    <th>
      Output
    </th>
    
    <th>
      Fungsi
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      Parse
    </td>
    
    <td>
      Template string
    </td>
    
    <td>
      Template AST
    </td>
    
    <td>
      Tokenizer → AST builder → validasi
    </td>
  </tr>
  
  <tr>
    <td>
      Transform
    </td>
    
    <td>
      Template AST
    </td>
    
    <td>
      Optimized AST
    </td>
    
    <td>
      Static hoisting, patch flags, tree flattening, block tree, v-once/v-memo
    </td>
  </tr>
  
  <tr>
    <td>
      Generate
    </td>
    
    <td>
      Optimized AST
    </td>
    
    <td>
      Render function (JS)
    </td>
    
    <td>
      Module mode (build) atau function mode (runtime)
    </td>
  </tr>
</tbody>
</table>

### Helper yang Dihasilkan Compiler (impor dari `'vue'`)

<table>
<thead>
  <tr>
    <th>
      Helper
    </th>
    
    <th>
      Peran
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <code>
        openBlock()
      </code>
      
       / <code>
        createElementBlock()
      </code>
    </td>
    
    <td>
      Membuka tracking scope & membuat block vnode (alias lama: <code>
        createBlock
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        createElementVNode()
      </code>
      
       / <code>
        createVNode()
      </code>
    </td>
    
    <td>
      Membuat element vnode (optimized)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        toDisplayString()
      </code>
    </td>
    
    <td>
      Konversi value ke display string (interpolasi)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        normalizeClass()
      </code>
      
       / <code>
        normalizeStyle()
      </code>
      
       / <code>
        normalizeProps()
      </code>
    </td>
    
    <td>
      Normalisasi binding class/style/props
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        withCtx()
      </code>
    </td>
    
    <td>
      Bind context untuk slot function
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        renderList()
      </code>
    </td>
    
    <td>
      Helper <code>
        v-for
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        renderSlot()
      </code>
    </td>
    
    <td>
      Helper <code>
        <slot>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        withDirectives()
      </code>
    </td>
    
    <td>
      Attach custom directive ke vnode
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        resolveComponent()
      </code>
      
       / <code>
        resolveDirective()
      </code>
    </td>
    
    <td>
      Resolve komponen/directive terdaftar by name
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        createCommentVNode()
      </code>
    </td>
    
    <td>
      Vnode komentar (placeholder <code>
        v-if
      </code>
      
       false, dll)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        Fragment
      </code>
    </td>
    
    <td>
      Type constant untuk fragment (multi-root / v-for)
    </td>
  </tr>
  
  <tr>
    <td>
      <code>
        _hoisted_N
      </code>
    </td>
    
    <td>
      Vnode statis yang di-cache di luar render function
    </td>
  </tr>
</tbody>
</table>

### Patch Flags (bitmask)

<table>
<thead>
  <tr>
    <th>
      Nilai
    </th>
    
    <th>
      Nama
    </th>
    
    <th>
      Arti
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      1
    </td>
    
    <td>
      <code>
        TEXT
      </code>
    </td>
    
    <td>
      Text content berubah
    </td>
  </tr>
  
  <tr>
    <td>
      2
    </td>
    
    <td>
      <code>
        CLASS
      </code>
    </td>
    
    <td>
      <code>
        class
      </code>
      
       binding berubah
    </td>
  </tr>
  
  <tr>
    <td>
      4
    </td>
    
    <td>
      <code>
        STYLE
      </code>
    </td>
    
    <td>
      <code>
        style
      </code>
      
       binding berubah
    </td>
  </tr>
  
  <tr>
    <td>
      8
    </td>
    
    <td>
      <code>
        PROPS
      </code>
    </td>
    
    <td>
      Props non-class/style berubah (<code>
        "id, value"
      </code>
      
      )
    </td>
  </tr>
  
  <tr>
    <td>
      16
    </td>
    
    <td>
      <code>
        FULL_PROPS
      </code>
    </td>
    
    <td>
      Dynamic key props (<code>
        v-bind
      </code>
      
       objek) — diff semua props
    </td>
  </tr>
  
  <tr>
    <td>
      32
    </td>
    
    <td>
      <code>
        NEED_HYDRATION
      </code>
    </td>
    
    <td>
      Perlu hydration treatment (SSR)
    </td>
  </tr>
  
  <tr>
    <td>
      64
    </td>
    
    <td>
      <code>
        STABLE_FRAGMENT
      </code>
    </td>
    
    <td>
      Fragment dengan urutan children stabil
    </td>
  </tr>
  
  <tr>
    <td>
      128
    </td>
    
    <td>
      <code>
        KEYED_FRAGMENT
      </code>
    </td>
    
    <td>
      Fragment dari <code>
        v-for
      </code>
      
       + <code>
        key
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      256
    </td>
    
    <td>
      <code>
        UNKEYED_FRAGMENT
      </code>
    </td>
    
    <td>
      Fragment <code>
        v-for
      </code>
      
       tanpa key
    </td>
  </tr>
  
  <tr>
    <td>
      512
    </td>
    
    <td>
      <code>
        NEED_PATCH
      </code>
    </td>
    
    <td>
      Non-prop node ref
    </td>
  </tr>
  
  <tr>
    <td>
      1024
    </td>
    
    <td>
      <code>
        DYNAMIC_SLOTS
      </code>
    </td>
    
    <td>
      Slot dinamis
    </td>
  </tr>
  
  <tr>
    <td>
      -1
    </td>
    
    <td>
      <code>
        HOISTED
      </code>
    </td>
    
    <td>
      Vnode statis — skip patching
    </td>
  </tr>
  
  <tr>
    <td>
      -2
    </td>
    
    <td>
      <code>
        BAIL
      </code>
    </td>
    
    <td>
      Optimizer bail-out — full diff
    </td>
  </tr>
</tbody>
</table>

### API Programatik

```javascript
import { compile } from 'vue'

const { code, ast, errors, tips } = compile(template, {
  mode: 'module',           // 'module' (build) | 'function' (runtime)
  hoistStatic: true,
  prefixIdentifiers: true,
  onError(err) { /* compile error */ }
})
```

## Best Practices

1. **Pakai template sebagai default** — compile-time optimizations (hoisting, patch flags, blocks) hanya hidup di template; turun ke render function hanya saat logika rendering memang sangat dinamis.
2. **Kompilasi di build time** — gunakan SFC + `@vitejs/plugin-vue` (atau `vue-loader`); jangan membawa runtime compiler ke bundle tanpa kebutuhan nyata.
3. **Biarkan node statis jadi statis** — jangan menaruh binding dynamic di bagian yang sebenarnya konstan (mis. `:class="'fixed'"` mengalahkan hoisting).
4. **key yang stabil di v-for** — `KEYED_FRAGMENT` (flag 128) hanya aktif dengan key yang benar; tanpa key, diffing jatuh ke jalur unkeyed yang lebih lambat dan bisa merusak state input.
5. **Jangan side-effect di ekspresi template** — ekspresi dievaluasi ulang saat re-render; logika di method/computed, tampilan di template.
6. **v-memo hanya untuk list besar dengan perubahan sebagian** — deps array harus minimal, berisi primitif/value yang benar-benar cukup merepresentasikan "apakah perlu update".
7. **Hindari non-deterministik saat SSR** — `Date.now()`, `Math.random()`, akses `window` di render menimbulkan hydration mismatch; tunda ke `onMounted` atau `<ClientOnly>`.
8. **Manfaatkan Template Explorer** untuk melihat output kompilasi (AST, patch flags, blok) saat men-debug performa render.
9. **Cek bundle untuk kode development-only** — pastikan production build memakai `vue.runtime.esm-bundler.js` + `process.env.NODE_ENV` di-stripping, supaya validasi template/warning tidak ikut production.
10. **Komponen mahal, DOM node murah** — di list besar, kurangi abstraksi komponen yang tidak perlu (anak berupa element biasa) alih-alih menambah render function manual.

## Sumber

- [https://vuejs.org/guide/extras/rendering-mechanism](https://vuejs.org/guide/extras/rendering-mechanism)
- [https://vuejs.org/guide/extras/render-function](https://vuejs.org/guide/extras/render-function)
- [https://vuejs.org/api/render-function](https://vuejs.org/api/render-function)
- [https://vuejs.org/guide/scaling-up/sfc](https://vuejs.org/guide/scaling-up/sfc)
- [https://vuejs.org/api/ssr](https://vuejs.org/api/ssr)
- [https://vuejs.org/guide/best-practices/performance](https://vuejs.org/guide/best-practices/performance)
- [https://nuxt.com/docs/4.x/guide/concepts/rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering)
- [https://template-explorer.vuejs.org/](https://template-explorer.vuejs.org/)

## Related

- [template-compilation](/concepts/learning/template-compilation) — panduan praktis: kapan build-time vs runtime, wiring Vite/Nuxt, SSR compile
- [template-syntax](/concepts/learning/template-syntax) — sintaks template yang dikompilasi (interpolation, directives)
- [template-directives](/concepts/learning/template-directives) — directives yang menghasilkan AST type DIRECTIVE (7)
- [single-file-components](/concepts/learning/single-file-components) — format SFC yang di-compile `@vue/compiler-sfc`
- [slots](/concepts/learning/slots) — helper `renderSlot`/`withCtx` yang dihasilkan compiler untuk `<slot>`
- [reactivity-fundamentals](/concepts/learning/reactivity-fundamentals) — dependencies yang di-track saat render effect berjalan
- [lifecycle-hooks](/concepts/learning/lifecycle-hooks) — kapan render function pertama dipanggil (mount)
- [askvue-vue-roadmap](https://github.com/ramaalfin/documentation-system-and-learning-hub/blob/main/wiki/learning/askvue-vue-roadmap.md) — posisi #1 dan #5 dari 82 topik
