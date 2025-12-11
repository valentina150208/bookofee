import { Router } from "express";
import { supabase } from "../supabase.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true });

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    let { title, description, date, location, capacity } = req.body;

    if (!title || !date || !location)
      return res.status(400).json({ error: "Campos obrigatórios faltando." });

    capacity = Number(capacity);
    if (isNaN(capacity) || capacity < 1)
      return res.status(400).json({ error: "Capacidade inválida." });

    const { data, error } = await supabase
      .from("events")
      .insert([
        {
          title,
          description: description || "",
          date,
          location,
          capacity,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// DELETE /api/events/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id);

    if (error) throw error;

    res.status(204).send(); // sem conteúdo
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
