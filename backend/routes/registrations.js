import { Router } from "express";
import { supabase } from "../supabase.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    let { event_id, name, email, phone } = req.body;

    if (!event_id || !name || !email)
      return res.status(400).json({ error: "Campos obrigatórios faltando." });

    const { data, error } = await supabase
      .from("event_registrations")
      .insert([{ event_id, name, email, phone: phone || "" }])
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
