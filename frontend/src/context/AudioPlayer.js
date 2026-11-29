import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  IconButton,
  Slider,
  Typography,
  Button,
  Dialog,
  DialogContent,
  Grow,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import Replay10Icon from "@mui/icons-material/Replay10";
import StopIcon from "@mui/icons-material/Stop";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import VolumeDownIcon from "@mui/icons-material/VolumeDown";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import SkipNextIcon from "@mui/icons-material/SkipNext";

const AudioPlayerContext = createContext(null);

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};

export const AudioPlayerProvider = ({ children }) => {
  const audioRef = useRef(null);
  const productsById = useSelector((state) => state.products?.allProducts);
  const catalog = useMemo(() => Object.values(productsById || {}), [productsById]);
  const playlistRef = useRef([]);
  const playlistIndexRef = useRef(-1);
  const [track, setTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.7);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const makeShuffledPlaylist = useCallback((firstTrack) => {
    const beatsById = new Map(
      catalog
        .filter((product) => product.type?.toLowerCase() === "beat" && product.audioPreviewUrl)
        .map((product) => [String(product.id), product])
    );
    if (firstTrack?.type?.toLowerCase() === "beat" && firstTrack.audioPreviewUrl) {
      beatsById.set(String(firstTrack.id), { ...beatsById.get(String(firstTrack.id)), ...firstTrack });
    }

    const beats = Array.from(beatsById.values());
    const first = beats.find((beat) => String(beat.id) === String(firstTrack?.id));
    const remaining = beats.filter((beat) => String(beat.id) !== String(firstTrack?.id));
    for (let i = remaining.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    playlistRef.current = first ? [first, ...remaining] : [];
    playlistIndexRef.current = first ? 0 : -1;
  }, [catalog]);

  const playTrack = useCallback((nextTrack) => {
    if (!nextTrack?.audioPreviewUrl) return;

    if (nextTrack.type?.toLowerCase() === "beat") makeShuffledPlaylist(nextTrack);
    else {
      playlistRef.current = [];
      playlistIndexRef.current = -1;
    }
    setTrack(nextTrack);
    setIsPlaying(true);
  }, [makeShuffledPlaylist]);

  const toggleTrack = useCallback((nextTrack) => {
    if (!nextTrack?.audioPreviewUrl) return;

    setTrack((currentTrack) => {
      const isSameTrack = currentTrack?.id === nextTrack.id;
      setIsPlaying((wasPlaying) => (isSameTrack ? !wasPlaying : true));
      if (!isSameTrack) {
        if (nextTrack.type?.toLowerCase() === "beat") makeShuffledPlaylist(nextTrack);
        else {
          playlistRef.current = [];
          playlistIndexRef.current = -1;
        }
      }
      return isSameTrack ? currentTrack : nextTrack;
    });
  }, [makeShuffledPlaylist]);

  const playPlaylistTrack = useCallback((direction = 1) => {
    const playlist = playlistRef.current;
    if (!playlist.length) return;

    let nextIndex = playlistIndexRef.current + direction;
    if (nextIndex >= playlist.length) {
      const currentTrack = playlist[playlistIndexRef.current];
      makeShuffledPlaylist(currentTrack);
      const reshuffled = playlistRef.current;
      // Avoid an immediate repeat at the cycle boundary when there is more than one beat.
      if (reshuffled.length > 1 && String(reshuffled[0].id) === String(currentTrack?.id)) {
        [reshuffled[0], reshuffled[1]] = [reshuffled[1], reshuffled[0]];
      }
      nextIndex = 0;
    } else if (nextIndex < 0) {
      nextIndex = playlist.length - 1;
    }

    playlistIndexRef.current = nextIndex;
    setTrack(playlistRef.current[nextIndex]);
    setIsPlaying(true);
  }, [makeShuffledPlaylist]);

  const nextTrack = useCallback(() => playPlaylistTrack(1), [playPlaylistTrack]);
  const previousTrack = useCallback(() => playPlaylistTrack(-1), [playPlaylistTrack]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const resume = useCallback(() => {
    if (track?.audioPreviewUrl) setIsPlaying(true);
  }, [track]);

  const stop = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime = 0;
    setCurrentTime(0);
    setIsPlaying(false);
  }, []);

  const rewind = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
    setCurrentTime(audioRef.current.currentTime);
  }, []);

  const close = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTrack(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const seek = useCallback((value) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = value;
    setCurrentTime(value);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track?.audioPreviewUrl) return;

    if (isPlaying) {
      audio.play().catch((err) => {
        console.error("Failed to play product preview:", err);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, track]);

  const value = useMemo(() => ({
    activeTrackId: track?.id || null,
    close,
    currentTime,
    duration,
    isPlaying,
    pause,
    playTrack,
    resume,
    rewind,
    seek,
    setVolume,
    stop,
    nextTrack,
    previousTrack,
    toggleTrack,
    volume,
  }), [close, currentTime, duration, isPlaying, nextTrack, pause, playTrack, previousTrack, resume, rewind, seek, stop, toggleTrack, track, volume]);

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={track?.audioPreviewUrl || ""}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onEnded={() => {
          if (playlistRef.current.length) playPlaylistTrack(1);
          else setIsPlaying(false);
        }}
      />
      <GlobalAudioPlayer track={track} />
    </AudioPlayerContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (!context) throw new Error("useAudioPlayer must be used within AudioPlayerProvider");
  return context;
};

const GlobalAudioPlayer = ({ track }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const {
    close,
    currentTime,
    duration,
    isPlaying,
    nextTrack,
    pause,
    previousTrack,
    resume,
    rewind,
    seek,
    setVolume,
    stop,
    volume,
  } = useAudioPlayer();

  if (!track) return null;

  return (
    <>
      {!isExpanded && <Box aria-hidden="true" sx={{ height: { xs: 102, md: 104 }, pointerEvents: "none" }} />}
      <Box
        component="footer"
        aria-label="Audio player"
        sx={(theme) => ({
        position: "fixed",
        left: { xs: 8, md: 24 },
        right: { xs: 8, md: 24 },
        bottom: { xs: 8, md: 22 },
        zIndex: 1400,
        display: "grid",
        gridTemplateColumns: { xs: "34px minmax(0, 1fr) auto 28px 28px", md: "56px minmax(0, 1fr) 360px 48px 48px" },
        gridTemplateRows: "auto",
        gap: { xs: 0.5, md: 2 },
        alignItems: "center",
        p: { xs: 0.6, md: 1.5 },
        borderRadius: { xs: "14px", md: "18px" },
        background: theme.custom.clay.surfaceSoft,
        border: theme.custom.clay.border,
        boxShadow: theme.custom.clay.floating,
        backdropFilter: "blur(24px) saturate(150%)",
        WebkitBackdropFilter: "blur(24px) saturate(150%)",
      })}
    >
      <Box sx={(theme) => ({
        position: "absolute",
        top: { xs: -46, md: "auto" },
        right: { xs: -8, md: 0 },
        display: { xs: "grid", md: "none" },
        gridTemplateColumns: "42px minmax(0, 1fr) 42px",
        alignItems: "center",
        gap: 0.75,
        width: { xs: "calc(100% + 16px)", md: "min(100%, 320px)" },
        px: 1.5,
        py: 0.5,
        borderRadius: "12px",
        background: theme.custom.clay.surfaceSoft,
        border: theme.custom.clay.border,
        boxShadow: theme.custom.clay.floating,
        backdropFilter: "blur(24px) saturate(150%)",
        WebkitBackdropFilter: "blur(24px) saturate(150%)",
        "& .MuiSlider-root": { py: 0.75 },
        "& .MuiSlider-thumb": { width: 11, height: 11 },
      })}>
        <Typography sx={{ fontSize: "0.7rem", color: "text.secondary", fontFamily: (theme) => theme.custom.fonts.mono }}>
          {formatTime(currentTime)}
        </Typography>
        <Slider
          size="small"
          min={0}
          max={duration || 0}
          value={Math.min(currentTime, duration || 0)}
          onChange={(e, value) => seek(Number(value))}
          aria-label="Audio progress"
        />
        <Typography sx={{ fontSize: "0.7rem", color: "text.secondary", fontFamily: (theme) => theme.custom.fonts.mono, textAlign: "right" }}>
          {formatTime(duration)}
        </Typography>
      </Box>

      <Box
        component="img"
        src={track.imageUrl || "/placeholder.jpg"}
        alt={track.title}
        sx={{
          width: { xs: 34, md: 56 },
          height: { xs: 34, md: 56 },
          borderRadius: { xs: "10px", md: "12px" },
          objectFit: "cover",
          bgcolor: "background.paper",
        }}
      />

      <Box sx={{ minWidth: 0 }}>
        <Typography
          component={RouterLink}
          to={`/products/${track.id}`}
          sx={{
          fontWeight: 700,
          fontSize: { xs: "0.76rem", md: "1rem" },
          lineHeight: 1.15,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          color: "inherit",
          textDecoration: "none",
          "&:hover": { color: "primary.main" },
        }}>
          {track.title}
        </Typography>
        <Box sx={{
          display: "grid",
          display: { xs: "none", md: "grid" },
          gridTemplateColumns: "40px minmax(0, 1fr) 40px",
          gap: { xs: 0, md: 1 },
          alignItems: "center",
          mt: { xs: 0.15, md: 0.8 },
          "& .MuiSlider-root": {
            py: { xs: 0.35, md: 1 },
          },
          "& .MuiSlider-thumb": {
            width: { xs: 10, md: 12 },
            height: { xs: 10, md: 12 },
          },
        }}>
          <Typography sx={{ display: { xs: "none", md: "block" }, fontSize: "0.72rem", color: "text.secondary", fontFamily: (theme) => theme.custom.fonts.mono }}>
            {formatTime(currentTime)}
          </Typography>
          <Slider
            size="small"
            min={0}
            max={duration || 0}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e, value) => seek(Number(value))}
            aria-label="Audio progress"
          />
          <Typography sx={{ display: { xs: "none", md: "block" }, fontSize: "0.72rem", color: "text.secondary", fontFamily: (theme) => theme.custom.fonts.mono, textAlign: "right" }}>
            {formatTime(duration)}
          </Typography>
        </Box>
      </Box>

      <Box sx={{
        gridColumn: "auto",
        display: "flex",
        gap: { xs: 0, md: 0.75 },
        alignItems: "center",
        justifyContent: "center",
      }}>
        <IconButton aria-label="Previous song" onClick={previousTrack} size="small" sx={{ width: { xs: 26, md: 40 }, height: { xs: 32, md: 40 } }}>
          <SkipPreviousIcon fontSize="small" />
        </IconButton>
        <IconButton aria-label="Rewind 10 seconds" onClick={rewind} sx={{ display: { xs: "none", md: "inline-flex" } }}>
          <Replay10Icon fontSize="small" />
        </IconButton>
        <IconButton
          aria-label={isPlaying ? "Pause" : "Play"}
          onClick={isPlaying ? pause : resume}
          sx={{
            width: { xs: 34, md: 48 },
            height: { xs: 34, md: 48 },
            minWidth: { xs: 34, md: 48 },
            minHeight: { xs: 34, md: 48 },
          }}
        >
          {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
        </IconButton>
        <IconButton aria-label="Next song" onClick={nextTrack} size="small" sx={{ width: { xs: 26, md: 40 }, height: { xs: 32, md: 40 } }}>
          <SkipNextIcon fontSize="small" />
        </IconButton>
        <IconButton aria-label="Stop" onClick={stop} sx={{ display: { xs: "none", md: "inline-flex" } }}>
          <StopIcon fontSize="small" />
        </IconButton>
        <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 1, width: 150 }}>
          <VolumeDownIcon sx={{ color: "text.secondary", fontSize: 18 }} />
          <Slider
            size="small"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e, value) => setVolume(Number(value))}
            aria-label="Volume"
          />
          <VolumeUpIcon sx={{ color: "text.secondary", fontSize: 18, display: { xs: "none", sm: "block" } }} />
        </Box>
      </Box>

      <IconButton
        aria-label="Expand audio player"
        onClick={() => setIsExpanded(true)}
        sx={{
          width: { xs: 28, md: 48 },
          height: { xs: 32, md: 48 },
          minWidth: { xs: 28, md: 48 },
          minHeight: { xs: 32, md: 48 },
        }}
      >
        <OpenInFullIcon sx={{ fontSize: { xs: 17, md: 20 } }} />
      </IconButton>

      <IconButton
        aria-label="Close player"
        onClick={close}
        sx={{
          width: { xs: 28, md: 48 },
          height: { xs: 32, md: 48 },
          minWidth: { xs: 28, md: 48 },
          minHeight: { xs: 32, md: 48 },
        }}
      >
        <CloseIcon sx={{ fontSize: { xs: 18, md: 24 } }} />
      </IconButton>

      <Dialog
        open={isExpanded}
        onClose={() => setIsExpanded(false)}
        fullScreen
        TransitionComponent={Grow}
        TransitionProps={{
          timeout: { enter: 520, exit: 360 },
          style: { transformOrigin: "50% calc(100% - 42px)" },
        }}
        sx={{ zIndex: 1600 }}
        PaperProps={{
          sx: (theme) => ({
            color: "text.primary",
            backgroundColor: theme.custom.colors.clayDeep,
            backgroundImage: "radial-gradient(ellipse at 50% 20%, rgba(255,87,159,0.2), transparent 48%), linear-gradient(145deg, rgba(255,255,255,0.04), transparent 48%)",
            transformOrigin: "50% calc(100% - 42px)",
          }),
        }}
        aria-labelledby="expanded-player-title"
      >
        <DialogContent sx={{ display: "flex", justifyContent: "center", overflowY: "auto", px: { xs: 2.5, sm: 4 }, py: { xs: 2, sm: 4 } }}>
          <Box sx={{ width: "100%", maxWidth: 520, minHeight: "100%", display: "flex", flexDirection: "column" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: { xs: 2.5, sm: 4 } }}>
              <IconButton aria-label="Collapse audio player" onClick={() => setIsExpanded(false)}>
                <KeyboardArrowDownIcon />
              </IconButton>
              <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "1.8px", textTransform: "uppercase", color: "text.secondary" }}>
                Now playing
              </Typography>
              <IconButton aria-label="Close player" onClick={close}>
                <CloseIcon />
              </IconButton>
            </Box>

            <Box sx={{ width: "min(72vw, 360px)", aspectRatio: "1 / 1", mx: "auto", mb: { xs: 3, sm: 4 }, borderRadius: { xs: "24px", sm: "32px" }, overflow: "hidden", boxShadow: (theme) => theme.custom.clay.floating, border: (theme) => theme.custom.clay.border, bgcolor: "background.paper" }}>
              <Box component="img" src={track.imageUrl || "/placeholder.jpg"} alt={track.title} sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </Box>

            <Box sx={{ mb: 1.25 }}>
              <Typography sx={{ fontFamily: (theme) => theme.custom.fonts.mono, fontSize: "0.68rem", letterSpacing: "1.6px", textTransform: "uppercase", color: "primary.main", mb: 0.6 }}>
                {String(track.type || "Product").replace(/_/g, " ")}
              </Typography>
              <Typography id="expanded-player-title" variant="h1" sx={{ fontSize: { xs: "1.8rem", sm: "2.25rem" }, lineHeight: 1.05, overflowWrap: "anywhere" }}>
                {track.title}
              </Typography>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: "42px minmax(0, 1fr) 42px", alignItems: "center", gap: 1, mb: 1 }}>
              <Typography sx={{ fontSize: "0.72rem", color: "text.secondary", fontFamily: (theme) => theme.custom.fonts.mono }}>{formatTime(currentTime)}</Typography>
              <Slider min={0} max={duration || 0} value={Math.min(currentTime, duration || 0)} onChange={(e, value) => seek(Number(value))} aria-label="Audio progress" />
              <Typography sx={{ fontSize: "0.72rem", color: "text.secondary", fontFamily: (theme) => theme.custom.fonts.mono, textAlign: "right" }}>{formatTime(duration)}</Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: { xs: 1, sm: 2 }, mb: 2.5 }}>
              <IconButton aria-label="Previous song" onClick={previousTrack} sx={{ width: 48, height: 48 }}><SkipPreviousIcon /></IconButton>
              <IconButton aria-label="Rewind 10 seconds" onClick={rewind} sx={{ width: 48, height: 48 }}><Replay10Icon /></IconButton>
              <IconButton aria-label={isPlaying ? "Pause" : "Play"} onClick={isPlaying ? pause : resume} sx={(theme) => ({ width: 68, height: 68, color: "primary.contrastText", background: theme.custom.gradients.brand, boxShadow: theme.custom.clay.raisedSmall, "&:hover": { background: theme.custom.gradients.brandHover, transform: "scale(1.04)" } })}>
                {isPlaying ? <PauseIcon sx={{ fontSize: 34 }} /> : <PlayArrowIcon sx={{ fontSize: 38, ml: 0.4 }} />}
              </IconButton>
              <IconButton aria-label="Next song" onClick={nextTrack} sx={{ width: 48, height: 48 }}><SkipNextIcon /></IconButton>
              <IconButton aria-label="Stop" onClick={stop} sx={{ width: 48, height: 48 }}><StopIcon /></IconButton>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, width: "min(100%, 280px)", mx: "auto", mb: 3 }}>
              <VolumeDownIcon sx={{ color: "text.secondary", fontSize: 18 }} />
              <Slider min={0} max={1} step={0.01} value={volume} onChange={(e, value) => setVolume(Number(value))} aria-label="Volume" />
              <VolumeUpIcon sx={{ color: "text.secondary", fontSize: 18 }} />
            </Box>

            <Button
              component={RouterLink}
              to={`/products/${track.id}`}
              onClick={() => setIsExpanded(false)}
              variant="outlined"
              sx={{ alignSelf: "center", px: 3, mt: "auto", mb: { xs: 1, sm: 2 } }}
            >
              View {track.type === "beat" ? "beat" : "product"} details
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
      </Box>
    </>
  );
};
