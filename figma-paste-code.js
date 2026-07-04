(async () => {
  const COLORS = {
    purple: hex("#6b4ce6"),
    pink: hex("#f472b6"),
    bg: hex("#f8f7fc"),
    white: hex("#ffffff"),
    text: hex("#1f1f2e"),
    textLight: hex("#6b7280"),
    border: hex("#e5e7eb"),
    green: hex("#22c55e"),
    lavender: hex("#f0ebff"),
  };
  const PAGE_W = 1280;
  const FONT = { family: "Inter", style: "Regular" };
  const FONT_BOLD = { family: "Inter", style: "Bold" };

  await figma.loadFontAsync(FONT);
  await figma.loadFontAsync(FONT_BOLD);

  function hex(h) {
    const c = h.replace("#", "");
    return {
      r: parseInt(c.slice(0, 2), 16) / 255,
      g: parseInt(c.slice(2, 4), 16) / 255,
      b: parseInt(c.slice(4, 6), 16) / 255,
    };
  }
  function solid(color) {
    return [{ type: "SOLID", color }];
  }
  function makeText(content, opts) {
    opts = opts || {};
    const node = figma.createText();
    node.fontName = opts.bold ? FONT_BOLD : FONT;
    node.characters = content;
    node.fontSize = opts.size || 15;
    node.fills = solid(opts.color || COLORS.text);
    if (opts.align) node.textAlignHorizontal = opts.align;
    return node;
  }
  function box(w, h, color, radius) {
    const r = figma.createRectangle();
    r.resize(w, h);
    r.fills = solid(color);
    if (radius) r.cornerRadius = radius;
    return r;
  }
  function makeFrame(name, w, h, opts) {
    opts = opts || {};
    const f = figma.createFrame();
    f.name = name;
    f.resize(w, h);
    f.fills = solid(opts.bg || COLORS.bg);
    f.layoutMode = opts.layout || "VERTICAL";
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "FIXED";
    f.itemSpacing = opts.gap || 0;
    f.paddingTop = opts.pt || 0;
    f.paddingBottom = opts.pb || 0;
    f.paddingLeft = opts.pl || 0;
    f.paddingRight = opts.pr || 0;
    if (opts.align) f.primaryAxisAlignItems = opts.align;
    if (opts.counterAlign) f.counterAxisAlignItems = opts.counterAlign;
    return f;
  }
  function hFrame(name, gap) {
    const f = figma.createFrame();
    f.name = name;
    f.layoutMode = "HORIZONTAL";
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "AUTO";
    f.itemSpacing = gap || 16;
    f.fills = [];
    return f;
  }
  function btn(label, variant, w) {
    const styles = {
      primary: { bg: COLORS.purple, fg: COLORS.white, stroke: null },
      secondary: { bg: COLORS.white, fg: COLORS.purple, stroke: COLORS.purple },
      green: { bg: COLORS.green, fg: COLORS.white, stroke: null },
      pink: { bg: COLORS.pink, fg: COLORS.white, stroke: null },
      outlineWhite: { bg: null, fg: COLORS.white, stroke: COLORS.white },
    };
    const c = styles[variant] || styles.primary;
    const b = makeFrame("Button / " + label, w || 160, 44, {
      layout: "HORIZONTAL", pt: 12, pb: 12, pl: 24, pr: 24,
      align: "CENTER", counterAlign: "CENTER",
    });
    b.cornerRadius = 8;
    b.fills = c.bg ? solid(c.bg) : [];
    if (c.stroke) { b.strokes = solid(c.stroke); b.strokeWeight = 2; }
    b.appendChild(makeText(label, { size: 15, bold: true, color: c.fg }));
    return b;
  }
  function navbar(activePage, pageW) {
    const nav = makeFrame("Navbar", pageW, 60, {
      layout: "HORIZONTAL", pt: 16, pb: 16, pl: 40, pr: 40,
      bg: COLORS.white, align: "SPACE_BETWEEN", counterAlign: "CENTER",
    });
    nav.strokes = solid(COLORS.border);
    nav.strokeWeight = 1;
    nav.appendChild(makeText("WoMentor", { size: 22, bold: true, color: COLORS.purple }));
    const links = hFrame("Nav Links", 24);
    ["Home", "Mentors", "Checkout", "Dashboard"].forEach(function (label) {
      const active =
        (activePage === "home" && label === "Home") ||
        (activePage === "mentors" && label === "Mentors") ||
        (activePage === "checkout" && label === "Checkout") ||
        (activePage === "dashboard" && label === "Dashboard");
      links.appendChild(makeText(label, {
        size: 15, bold: active, color: active ? COLORS.purple : COLORS.text,
      }));
    });
    nav.appendChild(links);
    return nav;
  }
  function footer(pageW) {
    const foot = makeFrame("Footer", pageW, 60, {
      layout: "HORIZONTAL", pt: 24, pb: 24, bg: COLORS.text,
      align: "CENTER", counterAlign: "CENTER",
    });
    foot.appendChild(makeText("WoMentor © 2026 — Empowering women in STEM", {
      size: 14, color: COLORS.white,
    }));
    return foot;
  }
  function pageShell(name, activePage, contentBuilder) {
    const page = makeFrame(name, PAGE_W, 900, { gap: 0 });
    page.appendChild(navbar(activePage, PAGE_W));
    contentBuilder(page);
    page.appendChild(footer(PAGE_W));
    return page;
  }
  function inputField(label, placeholder, fieldW) {
    const group = makeFrame("Form / " + label, fieldW, 70, { gap: 6 });
    group.fills = [];
    group.appendChild(makeText(label, { size: 14, bold: true }));
    const field = box(fieldW, 44, COLORS.white, 8);
    field.strokes = solid(COLORS.border);
    field.strokeWeight = 1;
    group.appendChild(field);
    group.appendChild(makeText(placeholder, { size: 15, color: COLORS.textLight }));
    return group;
  }
  function mentorCard(name, role, price) {
    const card = makeFrame("Card / " + name, 280, 220, {
      gap: 8, pt: 24, pb: 24, pl: 24, pr: 24, bg: COLORS.white,
    });
    card.cornerRadius = 12;
    card.strokes = solid(COLORS.border);
    card.strokeWeight = 1;
    card.appendChild(makeText(name, { size: 18, bold: true, color: COLORS.purple }));
    card.appendChild(makeText(role, { size: 14, color: COLORS.textLight }));
    card.appendChild(makeText(price, { size: 20, bold: true }));
    card.appendChild(btn("Book Session", "primary", 232));
    return card;
  }
  function featureBox(num, title, desc) {
    const f = makeFrame("Feature / " + title, 300, 180, {
      gap: 12, pt: 32, pb: 32, pl: 24, pr: 24, bg: COLORS.white,
      align: "CENTER", counterAlign: "CENTER",
    });
    f.cornerRadius = 12;
    f.strokes = solid(COLORS.border);
    f.strokeWeight = 1;
    f.appendChild(makeText(num, { size: 36, bold: true, color: COLORS.purple }));
    f.appendChild(makeText(title, { size: 18, bold: true }));
    f.appendChild(makeText(desc, { size: 14, color: COLORS.textLight, align: "CENTER" }));
    return f;
  }
  function statBox(num, label) {
    const s = makeFrame("Stat / " + label, 300, 100, {
      gap: 8, pt: 24, pb: 24, bg: COLORS.white,
      align: "CENTER", counterAlign: "CENTER",
    });
    s.cornerRadius = 12;
    s.strokes = solid(COLORS.border);
    s.strokeWeight = 1;
    s.appendChild(makeText(num, { size: 32, bold: true, color: COLORS.purple }));
    s.appendChild(makeText(label, { size: 14, color: COLORS.textLight }));
    return s;
  }

  function buildHome(x) {
    const page = pageShell("01 — Home", "home", function (root) {
      const hero = makeFrame("Hero", PAGE_W, 280, {
        gap: 16, pt: 80, pb: 80, pl: 24, pr: 24,
        align: "CENTER", counterAlign: "CENTER",
      });
      hero.fills = [{
        type: "GRADIENT_LINEAR",
        gradientTransform: [[0.707, 0.707, 0], [-0.707, 0.707, 0.5]],
        gradientStops: [
          { position: 0, color: { r: COLORS.purple.r, g: COLORS.purple.g, b: COLORS.purple.b, a: 1 } },
          { position: 1, color: { r: COLORS.pink.r, g: COLORS.pink.g, b: COLORS.pink.b, a: 1 } },
        ],
      }];
      hero.appendChild(makeText("Find Your STEM Mentor", { size: 42, bold: true, color: COLORS.white }));
      hero.appendChild(makeText("Connect with women leaders in Science, Technology, Engineering & Math.", {
        size: 18, color: COLORS.white,
      }));
      const heroBtns = hFrame("Hero Buttons", 16);
      heroBtns.appendChild(btn("Browse Mentors", "outlineWhite"));
      heroBtns.appendChild(btn("Get Started", "primary"));
      hero.appendChild(heroBtns);
      root.appendChild(hero);

      const section = makeFrame("How It Works", PAGE_W, 400, {
        gap: 32, pt: 40, pb: 40, pl: 140, pr: 140,
        align: "CENTER", counterAlign: "CENTER",
      });
      section.fills = [];
      section.appendChild(makeText("How It Works", { size: 32, bold: true }));
      section.appendChild(makeText("Three simple steps to start your journey.", { size: 15, color: COLORS.textLight }));
      const row = hFrame("Features", 24);
      row.appendChild(featureBox("1", "Sign Up", "Create your free profile and tell us your goals."));
      row.appendChild(featureBox("2", "Get Matched", "We match you with a mentor in your field."));
      row.appendChild(featureBox("3", "Grow", "Book sessions and grow your career."));
      section.appendChild(row);
      section.appendChild(btn("Join Now — $49/mo", "primary", 200));
      root.appendChild(section);
    });
    page.x = x;
    return page;
  }

  function buildMentors(x) {
    const page = pageShell("02 — Mentors", "mentors", function (root) {
      const section = makeFrame("Browse Mentors", PAGE_W, 600, {
        gap: 24, pt: 40, pb: 40, pl: 40, pr: 40,
      });
      section.fills = [];
      section.appendChild(makeText("Browse Mentors", { size: 32, bold: true }));
      section.appendChild(makeText("Pick a mentor and book a session.", { size: 15, color: COLORS.textLight }));
      const grid = hFrame("Mentor Grid", 24);
      grid.appendChild(mentorCard("Dr. Priya Sharma", "Software Engineer · Google · 12 yrs exp", "$60 / session"));
      grid.appendChild(mentorCard("Emily Chen", "Data Scientist · Meta · 8 yrs exp", "$55 / session"));
      grid.appendChild(mentorCard("Dr. Aisha Khan", "Biomedical Engineer · MIT · 15 yrs exp", "$70 / session"));
      grid.appendChild(mentorCard("Sarah Williams", "Product Manager · Amazon · 10 yrs exp", "$50 / session"));
      section.appendChild(grid);
      section.appendChild(btn("Can't find a match? Notify Me", "secondary", 280));
      root.appendChild(section);
    });
    page.x = x;
    return page;
  }

  function buildCheckout(x) {
    const page = pageShell("03 — Checkout", "checkout", function (root) {
      const section = makeFrame("Checkout Section", PAGE_W, 700, {
        gap: 24, pt: 40, pb: 40, pl: 390, pr: 390,
        align: "CENTER", counterAlign: "CENTER",
      });
      section.fills = [];
      section.appendChild(makeText("Checkout", { size: 32, bold: true }));
      section.appendChild(makeText("Complete your payment to book a session.", { size: 15, color: COLORS.textLight }));
      const checkoutBox = makeFrame("Checkout Box", 500, 520, {
        gap: 20, pt: 32, pb: 32, pl: 32, pr: 32, bg: COLORS.white,
      });
      checkoutBox.cornerRadius = 12;
      const summary = makeFrame("Order Summary", 436, 120, {
        gap: 8, pt: 16, pb: 16, pl: 16, pr: 16, bg: COLORS.lavender,
      });
      summary.cornerRadius = 8;
      [
        ["Mentorship Plan (Monthly)", "$49.00"],
        ["1 Session Booking", "$60.00"],
        ["Total", "$109.00"],
      ].forEach(function (pair, i) {
        const row = hFrame("Order Row", 0);
        row.primaryAxisAlignItems = "SPACE_BETWEEN";
        row.resize(404, 24);
        row.appendChild(makeText(pair[0], { size: i === 2 ? 18 : 15, bold: i === 2 }));
        row.appendChild(makeText(pair[1], { size: i === 2 ? 18 : 15, bold: i === 2 }));
        summary.appendChild(row);
      });
      checkoutBox.appendChild(summary);
      checkoutBox.appendChild(inputField("Full Name", "Jane Doe", 436));
      checkoutBox.appendChild(inputField("Email", "jane@email.com", 436));
      checkoutBox.appendChild(inputField("Card Number", "1234 5678 9012 3456", 436));
      checkoutBox.appendChild(inputField("Plan", "Monthly — $49/mo", 436));
      checkoutBox.appendChild(btn("Pay $109.00", "green", 436));
      section.appendChild(checkoutBox);
      root.appendChild(section);
    });
    page.x = x;
    return page;
  }

  function buildDashboard(x) {
    const page = pageShell("04 — Dashboard", "dashboard", function (root) {
      const section = makeFrame("Dashboard Section", PAGE_W, 600, {
        gap: 24, pt: 40, pb: 40, pl: 140, pr: 140,
      });
      section.fills = [];
      section.appendChild(makeText("My Dashboard", { size: 32, bold: true }));
      section.appendChild(makeText("Welcome back, Jane!", { size: 15, color: COLORS.textLight }));
      const stats = hFrame("Stats", 20);
      stats.appendChild(statBox("3", "Sessions Booked"));
      stats.appendChild(statBox("1", "Active Mentor"));
      stats.appendChild(statBox("$109", "Total Spent"));
      section.appendChild(stats);
      section.appendChild(makeText("Upcoming Session", { size: 22, bold: true }));
      const sessionCard = makeFrame("Upcoming Session Card", 500, 180, {
        gap: 8, pt: 24, pb: 24, pl: 24, pr: 24, bg: COLORS.white,
      });
      sessionCard.cornerRadius = 12;
      sessionCard.strokes = solid(COLORS.border);
      sessionCard.strokeWeight = 1;
      sessionCard.appendChild(makeText("Dr. Priya Sharma", { size: 18, bold: true, color: COLORS.purple }));
      sessionCard.appendChild(makeText("Software Engineering Career Chat", { size: 14 }));
      sessionCard.appendChild(makeText("July 10, 2026 · 4:00 PM", { size: 14, color: COLORS.textLight }));
      sessionCard.appendChild(btn("Book Another Session", "primary", 220));
      section.appendChild(sessionCard);
      section.appendChild(btn("Upgrade Plan", "pink", 160));
      root.appendChild(section);
    });
    page.x = x;
    return page;
  }

  const builders = [buildHome, buildMentors, buildCheckout, buildDashboard];
  let x = figma.viewport.center.x - (builders.length * (PAGE_W + 80)) / 2;
  const created = [];
  for (let i = 0; i < builders.length; i++) {
    const frame = builders[i](x);
    figma.currentPage.appendChild(frame);
    created.push(frame);
    x += PAGE_W + 80;
  }
  figma.viewport.scrollAndZoomIntoView(created);
  figma.notify("WoMentor: 4 pages generated!");
})();
