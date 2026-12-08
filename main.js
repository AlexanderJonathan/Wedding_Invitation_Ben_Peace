/* =========================================================
   VANILLA JAVASCRIPT (main.js)
   Emmanuel & Peace Wedding Invitation
   All interactive features are grouped and commented below.
   ========================================================= */

(() => {
    "use strict";

    /* ---------------------------------------------------------
       1. ELEMENT REFERENCES AND SHARED STATE
       --------------------------------------------------------- */
    const select = (selector) => document.querySelector(selector);

    const envelopeScreen = select("#envelopeScreen");
    const backgroundAudio = select("#backgroundAudio");
    const audioPicker = select("#audioPicker");
    const playButton = select("#playButton");
    const muteButton = select("#muteButton");
    const trackName = select("#trackName");

    let audioTracks = [];
    let activeTrackIndex = 0;
    let temporaryAudioUrls = [];
    let invitationOpened = false;
    let fadeInterval = null;

    /* ---------------------------------------------------------
       2. OPTIONAL DEFAULT AUDIO TRACK
       Add a hosted audio URL below if you want a default song.
       Leave the string empty to let guests choose their own.
       --------------------------------------------------------- */
    const DEFAULT_AUDIO_URL = "";

    if (DEFAULT_AUDIO_URL.trim() !== "") {
        audioTracks.push({
            name: "Wedding soundtrack",
            source: DEFAULT_AUDIO_URL,
            isLocal: false
        });

        loadAudioTrack(0);
    }

    /* ---------------------------------------------------------
       3. LOAD A SELECTED TRACK INTO THE AUDIO ELEMENT
       --------------------------------------------------------- */
    function loadAudioTrack(index) {
        if (audioTracks.length === 0) {
            trackName.textContent = "Choose a song";
            return;
        }

        activeTrackIndex =
            (index + audioTracks.length) % audioTracks.length;

        const selectedTrack = audioTracks[activeTrackIndex];

        backgroundAudio.src = selectedTrack.source;
        backgroundAudio.load();

        trackName.textContent = selectedTrack.name;
    }

    /* ---------------------------------------------------------
       4. PLAY MUSIC WITH A GENTLE FADE-IN
       The browser may block autoplay until the user interacts.
       Errors are caught so no unhandled promise rejection occurs.
       --------------------------------------------------------- */
    async function playMusic() {
        if (!backgroundAudio.src) {
            return;
        }

        try {
            clearInterval(fadeInterval);

            backgroundAudio.volume = 0;
            await backgroundAudio.play();

            let volume = 0;

            fadeInterval = setInterval(() => {
                volume = Math.min(1, volume + 0.08);
                backgroundAudio.volume = volume;

                if (volume >= 1) {
                    clearInterval(fadeInterval);
                }
            }, 90);

            playButton.textContent = "Ⅱ";
            playButton.setAttribute("aria-label", "Pause music");
        } catch (error) {
            playButton.textContent = "▶";
            playButton.setAttribute("aria-label", "Play music");
        }
    }

    /* ---------------------------------------------------------
       5. PAUSE MUSIC
       --------------------------------------------------------- */
    function pauseMusic() {
        clearInterval(fadeInterval);
        backgroundAudio.pause();

        playButton.textContent = "▶";
        playButton.setAttribute("aria-label", "Play music");
    }

    /* ---------------------------------------------------------
       6. PLAY/PAUSE AND MUTE BUTTON EVENTS
       --------------------------------------------------------- */
    playButton.addEventListener("click", () => {
        if (backgroundAudio.paused) {
            playMusic();
        } else {
            pauseMusic();
        }
    });

    muteButton.addEventListener("click", () => {
        backgroundAudio.muted = !backgroundAudio.muted;

        muteButton.textContent =
            backgroundAudio.muted ? "×" : "♫";

        muteButton.setAttribute(
            "aria-label",
            backgroundAudio.muted ? "Unmute music" : "Mute music"
        );
    });

    /* ---------------------------------------------------------
       7. PHONE / DEVICE AUDIO FILE PICKER
       Supports one or multiple audio files.
       Old object URLs are revoked before new ones are created.
       --------------------------------------------------------- */
    audioPicker.addEventListener("change", (event) => {
        const selectedFiles = Array.from(event.target.files || [])
            .filter((file) => file.type.startsWith("audio/"));

        if (selectedFiles.length === 0) {
            return;
        }

        temporaryAudioUrls.forEach((url) => {
            URL.revokeObjectURL(url);
        });

        temporaryAudioUrls = [];

        audioTracks = selectedFiles.map((file) => {
            const objectUrl = URL.createObjectURL(file);

            temporaryAudioUrls.push(objectUrl);

            return {
                name: file.name,
                source: objectUrl,
                isLocal: true
            };
        });

        loadAudioTrack(0);

        if (invitationOpened) {
            playMusic();
        } else if (audioTracks.length > 1) {
            trackName.textContent =
                `${audioTracks.length} tracks added`;
        }

        /* Reset the input so the same file can be selected again. */
        audioPicker.value = "";
    });

    /* ---------------------------------------------------------
       8. AUTOMATIC NEXT TRACK WHEN A TRACK ENDS
       --------------------------------------------------------- */
    backgroundAudio.addEventListener("ended", () => {
        if (audioTracks.length > 1) {
            loadAudioTrack(activeTrackIndex + 1);
            playMusic();
        }
    });

    /* ---------------------------------------------------------
       9. OPEN THE ENVELOPE AND UNLOCK PAGE SCROLLING
       --------------------------------------------------------- */
    function openInvitation() {
        if (invitationOpened) {
            return;
        }

        invitationOpened = true;
        envelopeScreen.classList.add("open");
        document.body.classList.remove("locked");

        if (backgroundAudio.src) {
            playMusic();
        }

        window.setTimeout(() => {
            envelopeScreen.remove();
        }, 1450);
    }

    envelopeScreen.addEventListener("click", openInvitation);

    envelopeScreen.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openInvitation();
        }
    });

    /* ---------------------------------------------------------
       10. LIVE COUNTDOWN TO THE WEDDING CEREMONY
       Event: 26 December 2026, 10:00 AM, Nigeria (UTC+1).
       --------------------------------------------------------- */
    const weddingDate = new Date(
        "2026-12-26T10:00:00+01:00"
    ).getTime();

    function updateCountdown() {
        const remainingTime = weddingDate - Date.now();
        const safeTime = Math.max(0, remainingTime);

        const values = {
            days: Math.floor(safeTime / 86400000),
            hours: Math.floor((safeTime % 86400000) / 3600000),
            minutes: Math.floor((safeTime % 3600000) / 60000),
            seconds: Math.floor((safeTime % 60000) / 1000)
        };

        Object.entries(values).forEach(([id, value]) => {
            const element = document.getElementById(id);

            const formattedValue =
                id === "days"
                    ? String(value).padStart(3, "0")
                    : String(value).padStart(2, "0");

            if (element.textContent !== formattedValue) {
                element.textContent = formattedValue;

                if (typeof element.animate === "function") {
                    element.animate(
                        [
                            {
                                opacity: 0.35,
                                transform: "translateY(4px)"
                            },
                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }
                        ],
                        { duration: 240 }
                    );
                }
            }
        });
    }

    updateCountdown();
    window.setInterval(updateCountdown, 1000);

    /* ---------------------------------------------------------
       11. SCROLL REVEAL USING INTERSECTION OBSERVER
       Reveals headings, images, text and staggered family cards.
       --------------------------------------------------------- */
    const revealElements = document.querySelectorAll(
        "[data-reveal], .stagger-children"
    );

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        /* Keep all content visible in browsers without IntersectionObserver. */
        revealElements.forEach((element) => element.classList.add("visible"));
    }

    /* ---------------------------------------------------------
       12. UPDATE THE TOP SCROLL PROGRESS BAR
       --------------------------------------------------------- */
    const progressBar = select("#scrollProgress");

    function updateScrollProgress() {
        const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress =
            scrollableHeight > 0
                ? (window.scrollY / scrollableHeight) * 100
                : 0;

        progressBar.style.width = `${progress}%`;
    }

    window.addEventListener(
        "scroll",
        updateScrollProgress,
        { passive: true }
    );

    updateScrollProgress();

    /* ---------------------------------------------------------
       13. AUTO-GLIDING HORIZONTAL MEMORY SLIDER
       Guests can still swipe the slider manually on touchscreens.
       --------------------------------------------------------- */
    const memoryTrack = select("#memoryTrack");
    let sliderInterval = null;

    function startMemorySlider() {
        clearInterval(sliderInterval);

        if (
            window.matchMedia && window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {
            return;
        }

        sliderInterval = setInterval(() => {
            const trackIsHovered =
                memoryTrack.matches(":hover");

            const trackHasFocus =
                memoryTrack.matches(":focus-within");

            if (trackIsHovered || trackHasFocus) {
                return;
            }

            const maximumScroll =
                memoryTrack.scrollWidth - memoryTrack.clientWidth;

            if (maximumScroll <= 0) {
                return;
            }

            const nextPosition =
                memoryTrack.scrollLeft >= maximumScroll - 5
                    ? 0
                    : memoryTrack.scrollLeft + 1;

            memoryTrack.scrollTo({
                left: nextPosition,
                behavior: "auto"
            });
        }, 35);
    }

    memoryTrack.addEventListener("pointerdown", () => {
        clearInterval(sliderInterval);
    });

    memoryTrack.addEventListener("pointerup", startMemorySlider);
    memoryTrack.addEventListener("pointercancel", startMemorySlider);

    startMemorySlider();

    /* ---------------------------------------------------------
       14. INTERACTIVE WEDDING COLOUR SWATCHES
       Clicking a colour displays its styling suggestion.
       --------------------------------------------------------- */
    const swatchButtons =
        document.querySelectorAll(".swatch-button");

    const swatchNote = select("#swatchNote");

    swatchButtons.forEach((button) => {
        button.addEventListener("click", () => {
            swatchButtons.forEach((item) => {
                item.classList.remove("active");
            });

            button.classList.add("active");
            swatchNote.textContent = button.dataset.note;
        });
    });

    /* ---------------------------------------------------------
       15. GENERATE AND DOWNLOAD A CALENDAR FILE
       Calendar times are written in UTC:
       Wedding 10:00 WAT = 09:00 UTC.
       Prayer 12:00 WAT = 11:00 UTC.
       --------------------------------------------------------- */
    function downloadCalendarEvent(eventDetails) {
        const calendarLines = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Emmanuel and Peace//Wedding Invitation//EN",
            "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT",
            `UID:${eventDetails.uid}`,
            "DTSTAMP:20261205T000000Z",
            `DTSTART:${eventDetails.start}`,
            `DTEND:${eventDetails.end}`,
            `SUMMARY:${eventDetails.title}`,
            `LOCATION:${eventDetails.location}`,
            `DESCRIPTION:${eventDetails.description}`,
            "END:VEVENT",
            "END:VCALENDAR"
        ];

        const calendarContent =
            calendarLines.join("\r\n");

        const calendarBlob = new Blob(
            [calendarContent],
            {
                type: "text/calendar;charset=utf-8"
            }
        );

        const calendarUrl =
            URL.createObjectURL(calendarBlob);

        const downloadLink =
            document.createElement("a");

        downloadLink.href = calendarUrl;
        downloadLink.download = eventDetails.filename;

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        window.setTimeout(() => {
            URL.revokeObjectURL(calendarUrl);
        }, 1000);
    }

    /* Wedding ceremony calendar download. */
    select("#weddingCalendarButton").addEventListener(
        "click",
        () => {
            downloadCalendarEvent({
                uid: "emmanuel-peace-wedding-20261226@example.com",
                start: "20261226T090000Z",
                end: "20261226T130000Z",
                title: "Wedding of Emmanuel Benjamin and Peace Friday Gimbiya",
                location: "ECWA Goodnews, Agban Kagoro, Kaduna State, Nigeria",
                description: "Join us to celebrate the wedding of Emmanuel Benjamin and Peace Friday Gimbiya.",
                filename: "Emmanuel-and-Peace-Wedding.ics"
            });
        }
    );

    /* Send-forth prayer calendar download. */
    select("#prayerCalendarButton").addEventListener(
        "click",
        () => {
            downloadCalendarEvent({
                uid: "peace-gimbiya-sendforth-prayer-20261219@example.com",
                start: "20261219T110000Z",
                end: "20261219T130000Z",
                title: "Send-forth Prayer for Miss Peace Friday (Gimbiya)",
                location: "Family Compound, Nissi Village, Kaduna, Nigeria",
                description: "Join the family for the send-forth prayer for Miss Peace Friday (Gimbiya).",
                filename: "Peace-Gimbiya-Sendforth-Prayer.ics"
            });
        }
    );

    /* ---------------------------------------------------------
       16. RSVP FORM: SHOW OR HIDE GUEST COUNT
       --------------------------------------------------------- */
    const attendanceSelect = select("#attendance");
    const guestCountWrapper = select("#guestCountWrapper");

    attendanceSelect.addEventListener("change", () => {
        guestCountWrapper.hidden =
            attendanceSelect.value !== "Attending";
    });

    /* ---------------------------------------------------------
       17. RSVP FORM: ADD GOODWILL MESSAGES TO GUESTBOOK
       This is a frontend-only preview. Use a backend/API to save
       responses permanently or make them visible to all guests.
       --------------------------------------------------------- */
    const rsvpForm = select("#rsvpForm");
    const wishList = select("#wishList");
    const formFeedback = select("#formFeedback");

    rsvpForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const guestName =
            select("#guestName").value.trim();

        const attendance =
            attendanceSelect.value;

        const guestCount =
            select("#guestCount").value;

        const wishMessage =
            select("#wishMessage").value.trim();

        if (!guestName) {
            return;
        }

        /* Display a response confirmation. */
        formFeedback.textContent =
            `Thank you, ${guestName}. Your response has been added to this invitation preview.`;

        formFeedback.style.color = "#276749";

        /* Add the guest's wish safely using textContent. */
        if (wishMessage) {
            const wishItem =
                document.createElement("div");

            wishItem.className = "wish-item";

            const guestHeading =
                document.createElement("strong");

            guestHeading.textContent = guestName;

            const guestWish =
                document.createElement("p");

            guestWish.textContent = wishMessage;

            wishItem.append(guestHeading, guestWish);
            wishList.prepend(wishItem);
        }

        /* Update and disable the submit button after submission. */
        const submitButton =
            rsvpForm.querySelector('button[type="submit"]');

        submitButton.textContent =
            attendance === "Attending"
                ? `RSVP received · ${guestCount} guest${guestCount === "1" ? "" : "s"}`
                : "Response received";

        submitButton.disabled = true;
    });

    /* ---------------------------------------------------------
       18. RELEASE TEMPORARY AUDIO FILE URLS
       This helps prevent memory leaks when the page is closed.
       --------------------------------------------------------- */
    window.addEventListener("pagehide", () => {
        clearInterval(fadeInterval);

        temporaryAudioUrls.forEach((url) => {
            URL.revokeObjectURL(url);
        });
    });

})();
