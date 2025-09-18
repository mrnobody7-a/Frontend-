import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Button,
  Box,
} from "@mui/material";
import { getLogger } from "../logger";

const logger = getLogger();

export default function StatsPage() {
  const [links, setLinks] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("shortenedUrls")) || [];
    const validLinks = saved.filter((l) => Date.now() < l.expiresAt);
    setLinks(validLinks);
  }, []);

  const deleteLink = (shortcode) => {
    let saved = JSON.parse(localStorage.getItem("shortenedUrls")) || [];
    saved = saved.filter((l) => l.shortcode !== shortcode);
    localStorage.setItem("shortenedUrls", JSON.stringify(saved));
    setLinks(saved);
    logger.info("Deleted shortened link", shortcode);
  };

  return (
    <Container>
      <Typography variant="h5" sx={{ mt: 3 }}>
        Statistics
      </Typography>
      {links.length === 0 ? (
        <Typography>No valid shortened URLs</Typography>
      ) : (
        <Box sx={{ mt: 2 }}>
          {links.map((l, i) => (
            <Paper key={i} sx={{ p: 2, my: 1 }}>
              <Typography>
                <b>{window.location.origin}/{l.shortcode}</b> → {l.url}
              </Typography>
              <Typography variant="caption">
                Expires: {new Date(l.expiresAt).toLocaleString()}
              </Typography>
              <Box sx={{ mt: 1 }}>
                <Button
                  color="error"
                  variant="contained"
                  size="small"
                  onClick={() => deleteLink(l.shortcode)}
                >
                  Delete
                </Button>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Container>
  );
}
