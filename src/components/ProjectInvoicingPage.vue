<script setup>
import SolutionPageView from './SolutionPageView.vue';
import { solutionPages } from '../data/solutionPages';

const page = solutionPages['project-invoicing'];
</script>

<template>
  <SolutionPageView :page="page" />
</template>
