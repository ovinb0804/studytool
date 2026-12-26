import type { Question } from "@/lib/types";

/**
 * Curated starter question bank modeled on Sri Lankan G.C.E. (A/L) Physical Science
 * (English Medium) exam formats:
 * - Physics / Chemistry Paper I: 5-option MCQs (A-E)
 * - Physics / Chemistry Paper II: Structured Essay with marking scheme steps
 * - Combined Maths Paper I (Pure) & Paper II (Applied): Multi-part problems + diagnostic MCQs
 *
 * Additional Past Paper questions are added via /library (PDF importer), and fresh
 * AI questions are generated via /api/generate-quiz when Gemini is configured.
 */
export const SEED_QUESTIONS: Question[] = [
  // ---------------------- PHYSICS: Unit 1 (Measurement) ----------------------
  {
    id: "q-phy-u01-1",
    sourceType: "past_paper",
    subject: "physics",
    unitId: "phy-u01",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "easy",
    year: 2021,
    marks: 1,
    conceptTag: "Dimensional Analysis",
    promptMd:
      "The viscous drag force $F$ acting on a spherical body of radius $r$ moving at speed $v$ in a fluid of dynamic viscosity $\\eta$ is given by $F = 6\\pi\\eta rv$. What are the dimensions of dynamic viscosity $\\eta$?",
    options: [
      "$[ML^{-1}T^{-1}]$",
      "$[MLT^{-1}]$",
      "$[ML^{-1}T^{-2}]$",
      "$[ML^{2}T^{-1}]$",
      "$[M^{-1}LT^{-1}]$",
    ],
    correctOptionIndex: 0,
    hintMd:
      "Rearrange for $\\eta = \\frac{F}{6\\pi rv}$ and substitute $[F] = [MLT^{-2}]$, $[r] = [L]$, $[v] = [LT^{-1}]$.",
    answerMd: "Option A: $[ML^{-1}T^{-1}]$",
    explanationMd:
      "**Step 1:** Isolate $\\eta$ from Stokes' law (ignoring the dimensionless constant $6\\pi$):\n$$[\\eta] = \\frac{[F]}{[r][v]}$$\n**Step 2:** Substitute base dimensions:\n$$[\\eta] = \\frac{MLT^{-2}}{L \\cdot LT^{-1}} = \\frac{MLT^{-2}}{L^2T^{-1}} = ML^{-1}T^{-1}$$\n**Check SI unit:** $\\text{kg m}^{-1}\\text{s}^{-1} = \\text{Pa}\\cdot\\text{s}$, matching $ML^{-1}T^{-1}$.",
  },
  {
    id: "q-phy-u01-2",
    sourceType: "past_paper",
    subject: "physics",
    unitId: "phy-u01",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2022,
    marks: 1,
    conceptTag: "Percentage Uncertainty",
    promptMd:
      "A student determines the density $\\rho = \\frac{m}{\\pi r^2 l}$ of a uniform cylindrical wire. The percentage errors in measuring mass $m$, radius $r$, and length $l$ are $1\\%$, $2\\%$, and $1\\%$ respectively. What is the maximum percentage error in $\\rho$?",
    options: ["$4\\%$", "$5\\%$", "$6\\%$", "$7\\%$", "$8\\%$"],
    correctOptionIndex: 2,
    hintMd:
      "Exponents multiply their respective percentage errors, and all error terms add up regardless of division.",
    answerMd: "Option C: $6\\%$",
    explanationMd:
      "**Rule for products and quotients:** If $Z = k A^a B^b C^c$, then maximum fractional error is:\n$$\\frac{\\Delta Z}{Z} = |a|\\frac{\\Delta A}{A} + |b|\\frac{\\Delta B}{B} + |c|\\frac{\\Delta C}{C}$$\nHere $\\rho = \\pi^{-1} m^1 r^{-2} l^{-1}$, so:\n$$\\%\\Delta\\rho = 1(1\\%) + 2(2\\%) + 1(1\\%) = 1\\% + 4\\% + 1\\% = 6\\%$$\nNotice the radius $r$ contributes the largest share because it is **squared**.",
  },
  {
    id: "q-phy-u01-3",
    sourceType: "unit_ai",
    subject: "physics",
    unitId: "phy-u01",
    paperPart: "Paper II Part A (Structured)",
    questionType: "structured",
    difficulty: "medium",
    marks: 10,
    conceptTag: "Vernier Calliper & Zero Error",
    promptMd:
      "A Vernier calliper has main scale divisions of $1\\,\\text{mm}$, and $10$ Vernier scale divisions coincide with $9$ main scale divisions.\n\n(a) State the least count of the instrument. *(2 marks)*\n\n(b) When the jaws are closed, the $0$ mark of the Vernier lies to the **left** of the $0$ mark of the main scale and the $7\\text{th}$ Vernier division aligns with a main scale mark. Calculate the zero error and state whether it is positive or negative. *(4 marks)*\n\n(c) When measuring the diameter of a sphere, the main scale reads $2.4\\,\\text{cm}$ and the $4\\text{th}$ Vernier division aligns. Find the true diameter. *(4 marks)*",
    hintMd:
      "For a negative zero error, count from the $10\\text{th}$ division backwards: $-(10 - 7) \\times \\text{LC}$.",
    answerMd:
      "(a) $0.1\\,\\text{mm}$ ($0.01\\,\\text{cm}$) · (b) $-0.03\\,\\text{cm}$ (negative) · (c) $2.47\\,\\text{cm}$",
    explanationMd:
      "**Marking Scheme:**\n- **(a)** $\\text{LC} = 1\\,\\text{MSD} - 1\\,\\text{VSD} = 1\\,\\text{mm} - 0.9\\,\\text{mm} = 0.1\\,\\text{mm} = 0.01\\,\\text{cm}$. *(2 marks)*\n- **(b)** Since the Vernier zero lies to the **left**, the zero error is **negative**. Magnitude $= (10 - 7) \\times 0.01\\,\\text{cm} = 0.03\\,\\text{cm}$, so Zero Error $= -0.03\\,\\text{cm}$. *(4 marks)*\n- **(c)** Observed reading $= 2.4 + (4 \\times 0.01) = 2.44\\,\\text{cm}$.\n$$\\text{True reading} = \\text{Observed} - \\text{Zero error} = 2.44 - (-0.03) = 2.47\\,\\text{cm}$$ *(4 marks)*",
  },

  // ---------------------- PHYSICS: Unit 2 (Mechanics) ----------------------
  {
    id: "q-phy-u02-1",
    sourceType: "past_paper",
    subject: "physics",
    unitId: "phy-u02",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2020,
    marks: 1,
    conceptTag: "Circular Motion & Friction",
    promptMd:
      "A car negotiates an unbanked flat circular bend of radius $50\\,\\text{m}$. The coefficient of static friction between the tyres and the dry road is $0.50$. Taking $g = 10\\,\\text{m s}^{-2}$, what is the maximum speed at which the car can round the bend without skidding?",
    options: [
      "$5.0\\,\\text{m s}^{-1}$",
      "$10.0\\,\\text{m s}^{-1}$",
      "$15.8\\,\\text{m s}^{-1}$",
      "$25.0\\,\\text{m s}^{-1}$",
      "$50.0\\,\\text{m s}^{-1}$",
    ],
    correctOptionIndex: 2,
    hintMd:
      "Equate maximum static friction $\\mu_s mg$ to the required centripetal force $\\frac{mv^2}{r}$.",
    answerMd: "Option C: $15.8\\,\\text{m s}^{-1}$",
    explanationMd:
      "**Step 1:** On a level road, static friction provides the entire centripetal force:\n$$\\frac{mv_{\\max}^2}{r} = \\mu_s R = \\mu_s mg$$\n**Step 2:** Cancel mass $m$ and solve for $v_{\\max}$:\n$$v_{\\max} = \\sqrt{\\mu_s g r} = \\sqrt{0.50 \\times 10 \\times 50} = \\sqrt{250} \\approx 15.81\\,\\text{m s}^{-1}$$\n**Common trap:** Forgetting the square root gives $250$, or dropping $\\mu_s$ gives $\\sqrt{500} \\approx 22.4\\,\\text{m s}^{-1}$.",
  },
  {
    id: "q-phy-u02-2",
    sourceType: "unit_ai",
    subject: "physics",
    unitId: "phy-u02",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    marks: 1,
    conceptTag: "Projectile Motion",
    promptMd:
      "A particle is projected from level ground with speed $u$ at an angle $\\theta$ above the horizontal. Which of the following expressions gives the ratio of its **maximum height** $H$ to its **horizontal range** $R$?",
    options: [
      "$\\frac{1}{4}\\tan\\theta$",
      "$\\frac{1}{2}\\tan\\theta$",
      "$4\\tan\\theta$",
      "$\\frac{1}{4}\\cot\\theta$",
      "$\\tan 2\\theta$",
    ],
    correctOptionIndex: 0,
    hintMd:
      "Use $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$ when dividing $H = \\frac{u^2\\sin^2\\theta}{2g}$ by $R = \\frac{u^2\\sin 2\\theta}{g}$.",
    answerMd: "Option A: $\\frac{1}{4}\\tan\\theta$",
    explanationMd:
      "**Step 1:** Write both standard formulas:\n$$H = \\frac{u^2\\sin^2\\theta}{2g}, \\qquad R = \\frac{u^2\\sin 2\\theta}{g} = \\frac{2u^2\\sin\\theta\\cos\\theta}{g}$$\n**Step 2:** Divide $H$ by $R$:\n$$\\frac{H}{R} = \\frac{\\sin^2\\theta / 2}{2\\sin\\theta\\cos\\theta} = \\frac{\\sin\\theta}{4\\cos\\theta} = \\frac{1}{4}\\tan\\theta$$\n**Quick check:** At $\\theta = 45^\\circ$, $H = R/4$, matching $\\frac{1}{4}\\tan 45^\\circ = \\frac{1}{4}$.",
  },
  {
    id: "q-phy-u02-3",
    sourceType: "unit_ai",
    subject: "physics",
    unitId: "phy-u02",
    paperPart: "Paper II Part B (Essay)",
    questionType: "structured",
    difficulty: "hard",
    marks: 15,
    conceptTag: "Momentum & Energy Conservation",
    promptMd:
      "A block $A$ of mass $2.0\\,\\text{kg}$ slides down a smooth curved track from a vertical height of $1.8\\,\\text{m}$ starting from rest. At the bottom, it collides head-on with a stationary block $B$ of mass $4.0\\,\\text{kg}$ resting on a horizontal floor with coefficient of kinetic friction $\\mu_k = 0.25$. After collision, $A$ rebounds at $1.0\\,\\text{m s}^{-1}$. ($g = 10\\,\\text{m s}^{-2}$)\n\n(a) Calculate the speed of $A$ just before impact. *(4 marks)*\n\n(b) Find the velocity of $B$ immediately after the collision. *(5 marks)*\n\n(c) Determine how far block $B$ slides before coming to rest. *(6 marks)*",
    hintMd:
      "Use conservation of mechanical energy for (a), linear momentum conservation (watch the negative sign for rebound!) for (b), and the work-energy theorem for (c).",
    answerMd:
      "(a) $6.0\\,\\text{m s}^{-1}$ · (b) $3.5\\,\\text{m s}^{-1}$ forward · (c) $2.45\\,\\text{m}$",
    explanationMd:
      "**(a)** By conservation of mechanical energy:\n$$m_A g h = \\tfrac{1}{2}m_A u_A^2 \\implies u_A = \\sqrt{2gh} = \\sqrt{2(10)(1.8)} = 6.0\\,\\text{m s}^{-1}$$ *(4 marks)*\n\n**(b)** Taking initial motion as positive ($v_A = -1.0\\,\\text{m s}^{-1}$):\n$$m_A u_A + 0 = m_A v_A + m_B v_B$$\n$$2.0(6.0) = 2.0(-1.0) + 4.0 v_B \\implies 14.0 = 4.0 v_B \\implies v_B = 3.5\\,\\text{m s}^{-1}$$ *(5 marks)*\n\n**(c)** Kinetic friction retards $B$ with $f_k = \\mu_k m_B g$. By work–energy theorem:\n$$\\mu_k m_B g d = \\tfrac{1}{2}m_B v_B^2 \\implies d = \\frac{v_B^2}{2\\mu_k g} = \\frac{3.5^2}{2(0.25)(10)} = \\frac{12.25}{5} = 2.45\\,\\text{m}$$ *(6 marks)*",
  },

  // ---------------------- PHYSICS: Unit 3 (Waves) ----------------------
  {
    id: "q-phy-u03-1",
    sourceType: "past_paper",
    subject: "physics",
    unitId: "phy-u03",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2023,
    marks: 1,
    conceptTag: "Simple Harmonic Motion",
    promptMd:
      "A particle executes simple harmonic motion with amplitude $A$ and angular frequency $\\omega$. At what displacement $x$ from the mean position is its kinetic energy equal to **three times** its potential energy?",
    options: ["$A/4$", "$A/2$", "$A/\\sqrt{2}$", "$\\sqrt{3}A/2$", "$A/3$"],
    correctOptionIndex: 1,
    hintMd:
      "Total energy $E = K + U = 4U$. Substitute $E = \\frac{1}{2}m\\omega^2 A^2$ and $U = \\frac{1}{2}m\\omega^2 x^2$.",
    answerMd: "Option B: $A/2$",
    explanationMd:
      "**Step 1:** Since $K = 3U$, total mechanical energy is $E = K + U = 4U$.\n**Step 2:** Substitute energy formulas:\n$$\\tfrac{1}{2}m\\omega^2 A^2 = 4\\left(\\tfrac{1}{2}m\\omega^2 x^2\\right) \\implies A^2 = 4x^2 \\implies x = \\pm \\frac{A}{2}$$\n**Check:** At $x = A/2$, $U = \\frac{1}{4}E$ and $K = \\frac{3}{4}E$, so $K = 3U$.",
  },

  // ---------------------- CHEMISTRY: Unit 1 (Atomic Structure) ----------------------
  {
    id: "q-che-u01-1",
    sourceType: "past_paper",
    subject: "chemistry",
    unitId: "che-u01",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "easy",
    year: 2021,
    marks: 1,
    conceptTag: "Quantum Numbers",
    promptMd:
      "Which of the following sets of quantum numbers $(n, l, m_l, m_s)$ is **not permitted** for an electron in an atom?",
    options: [
      "$(3, 2, -2, +\\tfrac{1}{2})$",
      "$(4, 1, 0, -\\tfrac{1}{2})$",
      "$(2, 2, -1, +\\tfrac{1}{2})$",
      "$(3, 0, 0, -\\tfrac{1}{2})$",
      "$(4, 3, +2, +\\tfrac{1}{2})$",
    ],
    correctOptionIndex: 2,
    hintMd: "Check the rule for the azimuthal quantum number: $0 \\le l \\le n - 1$.",
    answerMd: "Option C: $(2, 2, -1, +\\frac{1}{2})$",
    explanationMd:
      "The allowed values of quantum numbers are:\n- Principal: $n = 1, 2, 3, \\dots$\n- Azimuthal: $l = 0, 1, \\dots, (n-1)$\n- Magnetic: $m_l = -l, \\dots, 0, \\dots, +l$\n- Spin: $m_s = +\\tfrac{1}{2}$ or $-\\tfrac{1}{2}$\n\nIn **Option C**, $n = 2$ and $l = 2$, which violates $l \\le n - 1$ (there is no $2d$ subshell).",
  },
  {
    id: "q-che-u01-2",
    sourceType: "unit_ai",
    subject: "chemistry",
    unitId: "che-u01",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    marks: 1,
    conceptTag: "Ionization Energy Trends",
    promptMd:
      "Which of the following correctly arranges the **first ionization energies** of the Period 2 elements $\\text{B}, \\text{C}, \\text{N}, \\text{O}$ in **increasing** order?",
    options: [
      "$\\text{B} < \\text{C} < \\text{N} < \\text{O}$",
      "$\\text{B} < \\text{C} < \\text{O} < \\text{N}$",
      "$\\text{O} < \\text{N} < \\text{C} < \\text{B}$",
      "$\\text{C} < \\text{B} < \\text{O} < \\text{N}$",
      "$\\text{B} < \\text{O} < \\text{C} < \\text{N}$",
    ],
    correctOptionIndex: 1,
    hintMd:
      "Nitrogen has a half-filled $2p^3$ subshell, while oxygen has spin-pairing repulsion in one $2p$ orbital.",
    answerMd: "Option B: $\\text{B} < \\text{C} < \\text{O} < \\text{N}$",
    explanationMd:
      "Across Period 2, increasing effective nuclear charge raises IE₁ generally from $\\text{B} \\to \\text{C} \\to \\text{O} \\to \\text{N}$. However, **$\text{N}$ ($1s^2 2s^2 2p^3$)** has a **stable half-filled $2p$ subshell** while **$\text{O}$ ($1s^2 2s^2 2p^4$)** experiences inter-electronic pairing repulsion in the doubly occupied $2p$ orbital, making the first electron slightly easier to remove from $\\text{O}$ than from $\\text{N}$.",
  },

  // ---------------------- CHEMISTRY: Unit 2 (Bonding) ----------------------
  {
    id: "q-che-u02-1",
    sourceType: "past_paper",
    subject: "chemistry",
    unitId: "che-u02",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2022,
    marks: 1,
    conceptTag: "VSEPR & Hybridization",
    promptMd:
      "What are the hybridization of the central atom and the molecular shape of $\\text{SF}_4$ respectively?",
    options: [
      "$sp^3$, tetrahedral",
      "$sp^3d$, see-saw",
      "$sp^3d^2$, square planar",
      "$sp^3d$, trigonal bipyramidal",
      "$sp^3$, trigonal pyramidal",
    ],
    correctOptionIndex: 1,
    hintMd:
      "Sulphur has 6 valence electrons: 4 bonding pairs + 1 lone pair = steric number 5.",
    answerMd: "Option B: $sp^3d$, see-saw",
    explanationMd:
      "**Step 1:** Count electron domains on central $\\text{S}$: 4 $\\text{S–F}$ single bonds + 1 lone pair $= 5$ electron domains $\\implies$ **$sp^3d$ hybridization** (trigonal bipyramidal electron geometry).\n**Step 2:** Place the lone pair in an **equatorial** position to minimize $90^\\circ$ lone-pair/bonding-pair repulsions.\n**Result:** The molecular shape formed by the atoms is **see-saw**.",
  },
  {
    id: "q-che-u02-2",
    sourceType: "unit_ai",
    subject: "chemistry",
    unitId: "che-u02",
    paperPart: "Paper II Part A (Structured)",
    questionType: "structured",
    difficulty: "medium",
    marks: 10,
    conceptTag: "Lewis Structure & Formal Charge",
    promptMd:
      "Consider the thiocyanate ion, $\\text{SCN}^-$, where carbon is the central atom.\n\n(a) Draw two valid Lewis resonance structures for $\\text{SCN}^-$ showing lone pairs. *(4 marks)*\n\n(b) Calculate the formal charge on each atom in both structures. *(4 marks)*\n\n(c) State which resonance contributor is more significant and briefly justify why. *(2 marks)*",
    hintMd:
      "Formal charge $= V - L - \\frac{1}{2}B$. Negative formal charge prefers the more electronegative atom (N vs S).",
    answerMd:
      "Major contributor: $[:\\ddot{\\text{S}}-\\text{C}\\equiv\\text{N}:]^-$ with FC(S)=$-1$ vs $[\\ddot{\\text{S}}=\\text{C}=\\ddot{\\text{N}}]^-$ with FC(N)=$-1$. The structure with $-1$ on N dominates.",
    explanationMd:
      "**Total valence electrons:** $6(\\text{S}) + 4(\\text{C}) + 5(\\text{N}) + 1 = 16\\text{ e}^-$.\n- **Structure I:** $[:\\ddot{\\text{S}}=\\text{C}=\\ddot{\\text{N}}:]^-$ → FC: $\\text{S}=6-4-2=0$, $\\text{C}=4-0-4=0$, $\\text{N}=5-4-2=-1$.\n- **Structure II:** $[:\\!\\!\\ddot{\\text{S}}\\text{—C}\\equiv\\text{N}:]^-$ (3 lone pairs on S, 1 on N) → FC: $\\text{S}=6-6-1=-1$, $\\text{C}=0$, $\\text{N}=5-2-3=0$.\n- **(c)** **Structure I dominates** because nitrogen is more electronegative than sulphur, so placing the $-1$ formal charge on $\\text{N}$ lowers energy.",
  },

  // ---------------------- CHEMISTRY: Unit 3 (Chemical Calculations) ----------------------
  {
    id: "q-che-u03-1",
    sourceType: "unit_ai",
    subject: "chemistry",
    unitId: "che-u03",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    marks: 1,
    conceptTag: "Redox Stoichiometry",
    promptMd:
      "In acidic solution, $\\text{MnO}_4^-$ oxidizes $\\text{Fe}^{2+}$ according to:\n$$\\text{MnO}_4^- + 5\\text{Fe}^{2+} + 8\\text{H}^+ \\rightarrow \\text{Mn}^{2+} + 5\\text{Fe}^{3+} + 4\\text{H}_2\\text{O}$$\nWhat volume of $0.020\\,\\text{mol dm}^{-3}\\;\\text{KMnO}_4$ solution is required to completely oxidize $25.0\\,\\text{cm}^3$ of $0.100\\,\\text{mol dm}^{-3}\\;\\text{FeSO}_4$?",
    options: [
      "$5.0\\,\\text{cm}^3$",
      "$12.5\\,\\text{cm}^3$",
      "$25.0\\,\\text{cm}^3$",
      "$50.0\\,\\text{cm}^3$",
      "$125.0\\,\\text{cm}^3$",
    ],
    correctOptionIndex: 2,
    hintMd:
      "Find moles of $\\text{Fe}^{2+}$, divide by 5 to get moles of $\\text{MnO}_4^-$, then divide by $C(\\text{MnO}_4^-)$.",
    answerMd: "Option C: $25.0\\,\\text{cm}^3$",
    explanationMd:
      "**Step 1:** $n(\\text{Fe}^{2+}) = C \\times V = 0.100 \\times 0.0250 = 2.50 \\times 10^{-3}\\,\\text{mol}$.\n**Step 2:** Stoichiometric ratio $\\text{MnO}_4^- : \\text{Fe}^{2+} = 1 : 5$:\n$$n(\\text{MnO}_4^-) = \\frac{2.50 \\times 10^{-3}}{5} = 5.00 \\times 10^{-4}\\,\\text{mol}$$\n**Step 3:** Volume required:\n$$V = \\frac{5.00 \\times 10^{-4}}{0.020} = 0.0250\\,\\text{dm}^3 = 25.0\\,\\text{cm}^3$$",
  },

  // ---------------------- CHEMISTRY: Unit 12 (Equilibrium) ----------------------
  {
    id: "q-che-u12-1",
    sourceType: "past_paper",
    subject: "chemistry",
    unitId: "che-u12",
    paperPart: "Paper I (MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2020,
    marks: 1,
    conceptTag: "Kc Equilibrium Calculation",
    promptMd:
      "At $700\\,\\text{K}$, $K_c = 64.0$ for $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$. If $1.00\\,\\text{mol}$ of $\\text{H}_2$ and $1.00\\,\\text{mol}$ of $\\text{I}_2$ are placed in an evacuated $1.00\\,\\text{dm}^3$ vessel, what is the equilibrium concentration of $\\text{HI}$?",
    options: [
      "$0.40\\,\\text{mol dm}^{-3}$",
      "$0.80\\,\\text{mol dm}^{-3}$",
      "$1.20\\,\\text{mol dm}^{-3}$",
      "$1.60\\,\\text{mol dm}^{-3}$",
      "$2.00\\,\\text{mol dm}^{-3}$",
    ],
    correctOptionIndex: 3,
    hintMd: "Set up an ICE table with $-x, -x, +2x$, then take the positive square root of both sides.",
    answerMd: "Option D: $1.60\\,\\text{mol dm}^{-3}$",
    explanationMd:
      "**ICE Table ($V = 1.00\\,\\text{dm}^3$):**\nAt equilibrium: $[\\text{H}_2] = 1-x$, $[\\text{I}_2] = 1-x$, $[\\text{HI}] = 2x$.\n$$K_c = \\frac{(2x)^2}{(1-x)^2} = 64.0 \\implies \\frac{2x}{1-x} = 8.0$$\n$$2x = 8.0 - 8.0x \\implies 10x = 8.0 \\implies x = 0.80\\,\\text{mol dm}^{-3}$$\nTherefore $[\\text{HI}] = 2x = 1.60\\,\\text{mol dm}^{-3}$.",
  },

  // ---------------------- COMBINED MATHS: Pure & Applied ----------------------
  {
    id: "q-mat-p01-1",
    sourceType: "unit_ai",
    subject: "combined_maths",
    unitId: "mat-p01",
    paperPart: "Paper I Part A (Diagnostic MCQ)",
    questionType: "mcq",
    difficulty: "easy",
    marks: 1,
    conceptTag: "Modulus Inequalities",
    promptMd: "Find the complete solution set for the real inequality $|2x - 3| < 5$.",
    options: [
      "$-1 < x < 4$",
      "$-4 < x < 1$",
      "$x < -1 \\text{ or } x > 4$",
      "$1 < x < 4$",
      "$-1 \\le x \\le 4$",
    ],
    correctOptionIndex: 0,
    hintMd: "Rewrite $|2x - 3| < 5$ as $-5 < 2x - 3 < 5$.",
    answerMd: "Option A: $-1 < x < 4$",
    explanationMd:
      "**Step 1:** Remove the modulus:\n$$-5 < 2x - 3 < 5$$\n**Step 2:** Add $3$ across all parts:\n$$-2 < 2x < 8$$\n**Step 3:** Divide by $2$:\n$$-1 < x < 4$$\nNote it is a **strict** inequality, so endpoints $-1$ and $4$ are excluded.",
  },
  {
    id: "q-mat-p01-2",
    sourceType: "past_paper",
    subject: "combined_maths",
    unitId: "mat-p01",
    paperPart: "Paper I Part A (Pure)",
    questionType: "structured",
    difficulty: "medium",
    year: 2021,
    marks: 25,
    conceptTag: "Rational Inequality",
    promptMd:
      "Find the range of real values of $x$ satisfying:\n$$\\frac{x + 2}{x - 1} \\ge 2$$",
    hintMd:
      "Do **not** multiply both sides by $(x-1)$ blindly! Bring $2$ to the left side, combine over $(x-1)$, and use a sign diagram (or multiply by $(x-1)^2$).",
    answerMd: "$1 < x \\le 4$",
    explanationMd:
      "**Marking Scheme (25 marks):**\n1. Subtract $2$ from both sides:\n$$\\frac{x+2}{x-1} - 2 \\ge 0 \\implies \\frac{x + 2 - 2(x - 1)}{x - 1} \\ge 0 \\implies \\frac{4 - x}{x - 1} \\ge 0$$ *(10 marks)*\n2. Critical points: $x = 1$ (excluded — denominator cannot be zero!) and $x = 4$ (included). *(5 marks)*\n3. Sign analysis:\n   - For $x < 1$: $(+)/(-) = (-)$\n   - For $1 < x < 4$: $(+)/(+) = (+)$\n   - For $x > 4$: $(-)/(+) = (-)$\n4. Hence **$1 < x \\le 4$**. *(10 marks)*",
  },
  {
    id: "q-mat-p04-1",
    sourceType: "past_paper",
    subject: "combined_maths",
    unitId: "mat-p04",
    paperPart: "Paper I Part A (Diagnostic MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2022,
    marks: 1,
    conceptTag: "Vieta's Root Relations",
    promptMd:
      "If $\\alpha$ and $\\beta$ are the distinct real roots of $x^2 - 5x + 3 = 0$, what is the exact value of $\\alpha^2 + \\beta^2$?",
    options: ["$16$", "$19$", "$22$", "$25$", "$31$"],
    correctOptionIndex: 1,
    hintMd: "Use the identity $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$.",
    answerMd: "Option B: $19$",
    explanationMd:
      "**Step 1:** From Vieta's formulas for $ax^2 + bx + c = 0$:\n$$\\alpha + \\beta = -\\frac{-5}{1} = 5, \\qquad \\alpha\\beta = \\frac{3}{1} = 3$$\n**Step 2:** Substitute into the symmetric identity:\n$$\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = 5^2 - 2(3) = 25 - 6 = 19$$",
  },
  {
    id: "q-mat-p02-1",
    sourceType: "unit_ai",
    subject: "combined_maths",
    unitId: "mat-p02",
    paperPart: "Paper I Part A (Pure)",
    questionType: "structured",
    difficulty: "medium",
    marks: 25,
    conceptTag: "Partial Fractions",
    promptMd:
      "Express the following rational function in partial fractions:\n$$\\frac{3x + 5}{(x - 1)(x + 3)}$$",
    hintMd:
      "Set equal to $\\frac{A}{x-1} + \\frac{B}{x+3}$ and substitute $x = 1$ and $x = -3$.",
    answerMd: "$\\frac{2}{x - 1} + \\frac{1}{x + 3}$",
    explanationMd:
      "**Marking Scheme (25 marks):**\nLet $\\frac{3x+5}{(x-1)(x+3)} \\equiv \\frac{A}{x-1} + \\frac{B}{x+3}$. *(5 marks)*\nMultiply through: $3x + 5 \\equiv A(x+3) + B(x-1)$. *(5 marks)*\n- Put $x = 1$: $8 = 4A \\implies A = 2$. *(5 marks)*\n- Put $x = -3$: $-4 = -4B \\implies B = 1$. *(5 marks)*\nTherefore:\n$$\\frac{3x + 5}{(x - 1)(x + 3)} \\equiv \\frac{2}{x - 1} + \\frac{1}{x + 3}$$ *(5 marks)*",
  },
  {
    id: "q-mat-a01-1",
    sourceType: "unit_ai",
    subject: "combined_maths",
    unitId: "mat-a01",
    paperPart: "Paper II Part A (Applied)",
    questionType: "structured",
    difficulty: "medium",
    marks: 25,
    conceptTag: "Vector Dot Product",
    promptMd:
      "Two vectors are given by $\\vec{a} = 3\\mathbf{i} - 4\\mathbf{j}$ and $\\vec{b} = 4\\mathbf{i} + 3\\mathbf{j}$.\n\n(a) Compute $|\\vec{a}|$ and $|\\vec{b}|$. *(10 marks)*\n\n(b) Evaluate $\\vec{a} \\cdot \\vec{b}$ and deduce the angle between $\\vec{a}$ and $\\vec{b}$. *(15 marks)*",
    hintMd:
      "Recall $(x_1\\mathbf{i} + y_1\\mathbf{j})\\cdot(x_2\\mathbf{i} + y_2\\mathbf{j}) = x_1x_2 + y_1y_2$.",
    answerMd: "(a) $|\\vec{a}| = 5$, $|\\vec{b}| = 5$ · (b) $\\vec{a}\\cdot\\vec{b} = 0$, angle $= 90^\\circ$",
    explanationMd:
      "**(a)** Magnitudes:\n$$|\\vec{a}| = \\sqrt{3^2 + (-4)^2} = 5, \\qquad |\\vec{b}| = \\sqrt{4^2 + 3^2} = 5$$ *(10 marks)*\n\n**(b)** Dot product:\n$$\\vec{a} \\cdot \\vec{b} = (3)(4) + (-4)(3) = 12 - 12 = 0$$ Since neither vector is zero, $\\cos\\theta = 0 \\implies \\theta = 90^\\circ$ (the vectors are perpendicular). *(15 marks)*",
  },
  {
    id: "q-mat-p03-1",
    sourceType: "past_paper",
    subject: "combined_maths",
    unitId: "mat-p03",
    paperPart: "Paper I Part A (Diagnostic MCQ)",
    questionType: "mcq",
    difficulty: "medium",
    year: 2020,
    marks: 1,
    conceptTag: "General Trig Equation",
    promptMd: "What is the general solution of $\\cos\\theta = \\frac{1}{2}$ (for $n \\in \\mathbb{Z}$)?",
    options: [
      "$\\theta = 2n\\pi \\pm \\frac{\\pi}{3}$",
      "$\\theta = n\\pi + (-1)^n\\frac{\\pi}{3}$",
      "$\\theta = 2n\\pi \\pm \\frac{\\pi}{6}$",
      "$\\theta = n\\pi + \\frac{\\pi}{3}$",
      "$\\theta = n\\pi \\pm \\frac{\\pi}{6}$",
    ],
    correctOptionIndex: 0,
    hintMd:
      "Principal value is $\\frac{\\pi}{3}$, and cosine is positive in Quadrants I and IV.",
    answerMd: "Option A: $\\theta = 2n\\pi \\pm \\frac{\\pi}{3}$",
    explanationMd:
      "Since $\\cos\\left(\\frac{\\pi}{3}\\right) = \\frac{1}{2}$ and $\\cos\\theta = \\cos\\alpha \\iff \\theta = 2n\\pi \\pm \\alpha$, the general solution is:\n$$\\theta = 2n\\pi \\pm \\frac{\\pi}{3}, \\quad n \\in \\mathbb{Z}$$",
  },
];
