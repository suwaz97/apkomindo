import { defineStore } from "pinia";
import axiosInstance from "@/api/axios";

export const useAgendaStore = defineStore("agenda", {
  state: () => ({
    list: [],
    detail: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
  this.loading = true;
  this.error = null;

  try {
    const res = await axiosInstance.get("/agenda");

    // Ambil data dari pagination
    this.list = res.data?.data?.data || [];

  } catch (err) {
    this.error = err.message;
    this.list = [];
  } finally {
    this.loading = false;
  }
},

    async fetchById(id) {
      this.loading = true;
      this.error = null;
      this.detail = null;

      try {
        const res = await axiosInstance.get(`/agenda/${id}`);
        this.detail = res.data?.data || res.data;
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    }
  }
});
