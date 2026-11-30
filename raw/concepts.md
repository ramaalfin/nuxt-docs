# Concepts

Seksi ini adalah kamus konsep yang diimport dari knowledge base
`Documentation System & Learning Hub` dan **diurutkan berdasarkan
roadmap AskVue**
(nomor `#1–82` dari [roadmap.sh/vue](https://roadmap.sh/vue)).

Setiap halaman konsep memuat blok **"Urutan baca"** di bagian atas yang
menunjukkan posisinya dalam peta, termasuk tautan sebelumnya & berikutnya —
ikuti nomor tersebut bila ingin belajar berurutan.

## Urutan Roadmap (#1–82)

<table>
<thead>
  <tr>
    <th>
      #
    </th>
    
    <th>
      Halaman
    </th>
    
    <th>
      Topik
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      1
    </td>
    
    <td>
      <a href="/concepts/learning/template-compilation">
        Vue Template Compilation
      </a>
    </td>
    
    <td>
      Pipeline parse → transform → generate
    </td>
  </tr>
  
  <tr>
    <td>
      1, 5
    </td>
    
    <td>
      <a href="/concepts/learning/template-syntax">
        Template Syntax
      </a>
    </td>
    
    <td>
      Interpolasi, directives, binding
    </td>
  </tr>
  
  <tr>
    <td>
      1, 5
    </td>
    
    <td>
      <a href="/concepts/learning/vue-template-fundamentals">
        Vue Template Fundamentals
      </a>
    </td>
    
    <td>
      AST, virtual DOM, rendering mechanism
    </td>
  </tr>
  
  <tr>
    <td>
      5, 7, 18
    </td>
    
    <td>
      <a href="/concepts/learning/event-handling">
        Event Handling
      </a>
    </td>
    
    <td>
      v-on, inline & method handlers, modifiers
    </td>
  </tr>
  
  <tr>
    <td>
      6, 7
    </td>
    
    <td>
      <a href="/concepts/learning/component-events">
        Component Events
      </a>
    </td>
    
    <td>
      Emit, deklarasi, typing TypeScript
    </td>
  </tr>
  
  <tr>
    <td>
      8, 27
    </td>
    
    <td>
      <a href="/concepts/learning/component-v-model">
        Component v-model
      </a>
    </td>
    
    <td>
      defineModel, arguments, modifiers
    </td>
  </tr>
  
  <tr>
    <td>
      9, 10
    </td>
    
    <td>
      <a href="/concepts/learning/reactivity-fundamentals">
        Reactivity Fundamentals
      </a>
    </td>
    
    <td>
      ref, reactive, computed, watchers
    </td>
  </tr>
  
  <tr>
    <td>
      11
    </td>
    
    <td>
      <a href="/concepts/learning/lifecycle-hooks">
        Lifecycle Hooks
      </a>
    </td>
    
    <td>
      onMounted, onUnmounted, urutan hook
    </td>
  </tr>
  
  <tr>
    <td>
      12
    </td>
    
    <td>
      <a href="/concepts/learning/single-file-components">
        Single-File Components
      </a>
    </td>
    
    <td>
      <code>
        <script setup>
      </code>
      
      , <code>
        <style scoped>
      </code>
    </td>
  </tr>
  
  <tr>
    <td>
      13
    </td>
    
    <td>
      <a href="/concepts/learning/fallthrough-attributes">
        Fallthrough Attributes
      </a>
    </td>
    
    <td>
      $attrs, inheritAttrs
    </td>
  </tr>
  
  <tr>
    <td>
      14
    </td>
    
    <td>
      <a href="/concepts/learning/component-registration">
        Component Registration
      </a>
    </td>
    
    <td>
      Global vs local, tree-shaking
    </td>
  </tr>
  
  <tr>
    <td>
      15
    </td>
    
    <td>
      <a href="/concepts/learning/props">
        Props
      </a>
    </td>
    
    <td>
      Deklarasi, validasi, one-way data flow
    </td>
  </tr>
  
  <tr>
    <td>
      16
    </td>
    
    <td>
      <a href="/concepts/learning/slots">
        Slots
      </a>
    </td>
    
    <td>
      Named, scoped, dynamic
    </td>
  </tr>
  
  <tr>
    <td>
      17
    </td>
    
    <td>
      <a href="/concepts/learning/provide-inject">
        Provide / Inject
      </a>
    </td>
    
    <td>
      Dependency injection hierarki
    </td>
  </tr>
  
  <tr>
    <td>
      19
    </td>
    
    <td>
      <a href="/concepts/learning/global-properties">
        Global Properties
      </a>
    </td>
    
    <td>
      app.config.globalProperties, plugins
    </td>
  </tr>
  
  <tr>
    <td>
      20
    </td>
    
    <td>
      <a href="/concepts/learning/async-components">
        Async Components
      </a>
    </td>
    
    <td>
      defineAsyncComponent + Suspense
    </td>
  </tr>
  
  <tr>
    <td>
      21, 40
    </td>
    
    <td>
      <a href="/concepts/learning/template-directives">
        Directives
      </a>
    </td>
    
    <td>
      v-bind s/d v-cloak, modifiers
    </td>
  </tr>
  
  <tr>
    <td>
      40
    </td>
    
    <td>
      <a href="/concepts/learning/custom-directives">
        Custom Directives
      </a>
    </td>
    
    <td>
      Directive lifecycle sendiri
    </td>
  </tr>
  
  <tr>
    <td>
      41
    </td>
    
    <td>
      <a href="/concepts/learning/composition-api">
        Composition API
      </a>
    </td>
    
    <td>
      setup(), reactive primitives
    </td>
  </tr>
  
  <tr>
    <td>
      42
    </td>
    
    <td>
      <a href="/concepts/learning/options-api-vs-composition">
        Options API vs Composition API
      </a>
    </td>
    
    <td>
      Perbandingan & migrasi
    </td>
  </tr>
  
  <tr>
    <td>
      43–45
    </td>
    
    <td>
      <a href="/concepts/learning/data-fetching-patterns">
        Data Fetching Patterns
      </a>
    </td>
    
    <td>
      REST vs GraphQL, native fetch
    </td>
  </tr>
  
  <tr>
    <td>
      46
    </td>
    
    <td>
      <a href="/concepts/learning/axios-interceptors">
        Axios Interceptors
      </a>
    </td>
    
    <td>
      Request/response hook, refresh token
    </td>
  </tr>
  
  <tr>
    <td>
      47
    </td>
    
    <td>
      <a href="/concepts/learning/graphql-with-vue">
        GraphQL with Vue
      </a>
    </td>
    
    <td>
      Apollo Client & vue-apollo v4
    </td>
  </tr>
  
  <tr>
    <td>
      48
    </td>
    
    <td>
      <a href="/concepts/learning/vue-query">
        TanStack Vue Query
      </a>
    </td>
    
    <td>
      Cache server state, queryKey
    </td>
  </tr>
  
  <tr>
    <td>
      49–53
    </td>
    
    <td>
      <a href="/concepts/learning/forms-validation">
        Forms & Validasi
      </a>
    </td>
    
    <td>
      v-model, VeeValidate + Zod
    </td>
  </tr>
  
  <tr>
    <td>
      50
    </td>
    
    <td>
      <a href="/concepts/learning/crud-data-management">
        CRUD Data Management
      </a>
    </td>
    
    <td>
      Ringkasan + <a href="/concepts/cases/crud">
        studi kasus CRUD
      </a>
    </td>
  </tr>
  
  <tr>
    <td>
      54, 55
    </td>
    
    <td>
      <a href="/concepts/learning/pinia-state-management">
        State Management & Pinia
      </a>
    </td>
    
    <td>
      defineStore, SSR
    </td>
  </tr>
  
  <tr>
    <td>
      54, 56, 62
    </td>
    
    <td>
      <a href="/concepts/learning/vue-progressive-framework">
        Vue Progressive Framework
      </a>
    </td>
    
    <td>
      Ekosistem & adopsi bertahap
    </td>
  </tr>
  
  <tr>
    <td>
      56, 57
    </td>
    
    <td>
      <a href="/concepts/learning/nuxt-routing-middleware">
        Vue Router & Nuxt Routing
      </a>
    </td>
    
    <td>
      Guards, file-based, middleware
    </td>
  </tr>
  
  <tr>
    <td>
      58–62
    </td>
    
    <td>
      <a href="/concepts/learning/nuxt-ssr-plugins">
        Nuxt SSR & Plugins
      </a>
    </td>
    
    <td>
      SSR, SSG, nuxt.config, plugins
    </td>
  </tr>
  
  <tr>
    <td>
      63
    </td>
    
    <td>
      <a href="/concepts/learning/tailwind-css">
        Tailwind CSS
      </a>
    </td>
    
    <td>
      Utility-first, v4 di Nuxt
    </td>
  </tr>
  
  <tr>
    <td>
      64, 65
    </td>
    
    <td>
      <a href="/concepts/learning/vue-transitions">
        Transisi & Animasi
      </a>
    </td>
    
    <td>
      Transition, TransitionGroup, hooks
    </td>
  </tr>
  
  <tr>
    <td>
      66
    </td>
    
    <td>
      <a href="/concepts/learning/teleport-dynamic-components">
        Teleport & Komponen Dinamis
      </a>
    </td>
    
    <td>
      Modal portal, <code>
        <component :is>
      </code>
      
      , KeepAlive
    </td>
  </tr>
  
  <tr>
    <td>
      70, 71
    </td>
    
    <td>
      <a href="/concepts/learning/vue-performance">
        Performa Vue
      </a>
    </td>
    
    <td>
      v-memo, reaktivitas dangkal, bundle
    </td>
  </tr>
  
  <tr>
    <td>
      72, 73
    </td>
    
    <td>
      <a href="/concepts/learning/vue-debugging">
        Debugging Vue & Nuxt
      </a>
    </td>
    
    <td>
      DevTools, errorHandler, logging
    </td>
  </tr>
  
  <tr>
    <td>
      73
    </td>
    
    <td>
      <a href="/concepts/learning/error-handling">
        Error Handling di Vue
      </a>
    </td>
    
    <td>
      Error boundary, fallback
    </td>
  </tr>
  
  <tr>
    <td>
      74–76
    </td>
    
    <td>
      <a href="/concepts/learning/vue-testing">
        Testing Vue
      </a>
    </td>
    
    <td>
      Vitest, Testing Library, Playwright
    </td>
  </tr>
  
  <tr>
    <td>
      78
    </td>
    
    <td>
      <a href="/concepts/learning/vueuse">
        VueUse
      </a>
    </td>
    
    <td>
      Composable siap pakai
    </td>
  </tr>
</tbody>
</table>

## Beyond the Roadmap

<table>
<thead>
  <tr>
    <th>
      Halaman
    </th>
    
    <th>
      Ringkasan
    </th>
  </tr>
</thead>

<tbody>
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/software-architecture-patterns">
        Software Architecture Patterns
      </a>
    </td>
    
    <td>
      Micro-frontends, BFF, API Gateway, event-driven
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/system-design-fundamentals">
        System Design Fundamentals
      </a>
    </td>
    
    <td>
      Distributed systems, CAP, load balancing
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/caching-and-partitioning">
        Caching Strategies & Data Partitioning
      </a>
    </td>
    
    <td>
      Strategi cache & pembagian data
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/sql-vs-nosql">
        SQL vs NoSQL
      </a>
    </td>
    
    <td>
      ACID, indexing, pemilihan database
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/fundamentals-depth-interviews">
        Fundamentals Depth untuk Interview Senior
      </a>
    </td>
    
    <td>
      Pendalaman fundamental
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/ai-era-engineering-roles">
        Peran Engineer Era AI
      </a>
    </td>
    
    <td>
      Design, Product, Forward Deployed
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/developer-as-ai-orchestrator">
        Developer sebagai AI Orchestrator
      </a>
    </td>
    
    <td>
      Peran baru frontend
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/engineering-judgment-ai-era">
        Engineering Judgment di Era AI
      </a>
    </td>
    
    <td>
      Anti "paper tiger"
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/domain-knowledge-over-tech-stack">
        Domain Knowledge over Tech Stack
      </a>
    </td>
    
    <td>
      Nilai domain > tool
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/company-knowledge-trap">
        Company-Specific Knowledge Trap
      </a>
    </td>
    
    <td>
      Jebakan aturan 5–7 tahun
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/end-to-end-ownership">
        End-to-End Ownership
      </a>
    </td>
    
    <td>
      Melawan red tape
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/technical-initiative">
        Technical Initiative
      </a>
    </td>
    
    <td>
      Berkarya tanpa menunggu izin
    </td>
  </tr>
  
  <tr>
    <td>
      <a href="/concepts/beyond-the-roadmap/frontend-to-fullstack-transition">
        Frontend → Full-Stack Transition
      </a>
    </td>
    
    <td>
      Jalur transisi di era AI
    </td>
  </tr>
</tbody>
</table>

## Studi Kasus

- [CRUD Data Management — Kasus Implementasi](/concepts/cases/crud) — implementasi nyata modal tambah/edit/hapus/detail + Pinia store di proyek AskVue.
