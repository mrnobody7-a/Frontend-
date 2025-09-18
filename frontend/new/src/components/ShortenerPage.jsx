import React, { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Box,
} from "@mui/material";
import { generateShortcode } from "../utils/shortcode";
import { getLogger } from "../logger";

const logger = getLogger();

export default function ShortenerPage() {
  const [urls, setUrls] = useState([{ url: "", validity: "", shortcode: "" }]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const handleChange = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index][field] = value;
    setUrls(newUrls);
  };

  const addRow = () => {
    if (urls.length < 5) {
      setUrls([...urls, { url: "", validity: "", shortcode: "" }]);
    }
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = () => {
    try {
      setError("");
      const saved = JSON.parse(localStorage.getItem("shortenedUrls")) || [];

      const newResults = urls.map((entry) => {
        if (!validateUrl(entry.url)) {
          throw new Error(`Invalid URL: ${entry.url}`);
        }

        const validity = entry.validity
          ? parseInt(entry.validity, 10)
          : 30; // default 30 minutes

        if (isNaN(validity) || validity <= 0) {
          throw new Error("Validity must be a positive integer");
        }

        let shortcode = entry.shortcode || generateShortcode();

        // Ensure uniqueness
        while (saved.find((s) => s.shortcode === shortcode)) {
          shortcode = generateShortcode();
        }

        const newEntry = {
          url: entry.url,
          shortcode,
          createdAt: Date.now(),
          expiresAt: Date.now() + validity * 60 * 1000,
        };

        saved.push(newEntry);
        return newEntry;
      });

      localStorage.setItem("shortenedUrls", JSON.stringify(saved));
      setResults(newResults);
      logger.info("Shortened URLs created", newResults);
    } catch (err) {
      setError(err.message);
      logger.error("Error shortening URLs", err);
    }
  };

  return (
    <Container>
      <Typography variant="h5" sx={{ mt: 3 }}>
        Shorten up to 5 URLs
      </Typography>
      {urls.map((entry, i) => (
        <Paper key={i} sx={{ p: 2, my: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                label="URL"
                value={entry.url}
                onChange={(e) => handleChange(i, "url", e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Validity (minutes)"
                value={entry.validity}
                onChange={(e) => handleChange(i, "validity", e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Custom Shortcode"
                value={entry.shortcode}
                onChange={(e) => handleChange(i, "shortcode", e.target.value)}
              />
            </Grid>
          </Grid>
        </Paper>
      ))}
      <Box sx={{ my: 2 }}>
        <Button onClick={addRow} disabled={urls.length >= 5}>
          Add More
        </Button>
      </Box>
      <Button variant="contained" onClick={handleSubmit}>
        Create Short Links
      </Button>

      {error && (
        <Typography color="error" sx={{ mt: 2 }}>
          {error}
        </Typography>
      )}

      {results.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6">Results:</Typography>
          {results.map((r, i) => (
            <Paper key={i} sx={{ p: 1, my: 1 }}>
              <Typography>
                {r.url} → <b>{window.location.origin}/{r.shortcode}</b>
              </Typography>
              <Typography variant="caption">
                Expires at: {new Date(r.expiresAt).toLocaleString()}
              </Typography>
            </Paper>
          ))}
        </Box>
      )}
    </Container>
  );
}
