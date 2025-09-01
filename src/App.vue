<template>
  <div>
    <nav class="navbar">
      <router-link to="/">Home</router-link> |
      <router-link to="/editor">Editor</router-link>
    </nav>
    <router-view />
  </div>
</template>

<script setup>

</script>

<style>
.navbar {
  padding: 10px;
  background: #f4f4f4;
}
.navbar a {
  margin: 0 5px;
  text-decoration: none;
  font-weight: bold;
}
</style>
