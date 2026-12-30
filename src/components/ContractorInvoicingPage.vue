<script setup>
import SolutionPageView from './SolutionPageView.vue';
import { solutionPages } from '../data/solutionPages';

const page = solutionPages['contractor-invoicing'];
</script>

<template>
  <SolutionPageView :page="page" />
</template>
