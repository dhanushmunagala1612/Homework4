// ===============================
// homework4.js — V Care Medicals Patient Form (HW4)
// ===============================

document.addEventListener("DOMContentLoaded", () => {
  // ---------------- Helpers ----------------
  const byId = (id) => document.getElementById(id);
  const setError = (input, errEl, msg) => {
    if (errEl) errEl.textContent = msg || "";
    if (input) input.setCustomValidity(msg || "");
  };

  // Cookie + LocalStorage helpers
  const COOKIE_NAME = "vcare_firstname_hw4";
  const LOCAL_PREFIX = "vcare_hw4_";
  const isSecureField = (name) =>
    ["ssn", "password", "confirm_password"].includes(name);

  const setCookie = (name, value, hours) => {
    const d = new Date();
    d.setTime(d.getTime() + hours * 60 * 60 * 1000);
    document.cookie =
      name +
      "=" +
      encodeURIComponent(value) +
      ";expires=" +
      d.toUTCString() +
      ";path=/";
  };

  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return decodeURIComponent(parts.pop().split(";").shift());
    }
    return "";
  };

  const eraseCookie = (name) => {
    document.cookie = name + "=; Max-Age=0; path=/";
  };

  const saveFieldToLocalStorage = (el) => {
    if (!window.localStorage || !el || !el.name || isSecureField(el.name)) return;
    const key = LOCAL_PREFIX + el.name;
    let value = "";
    if (el.type === "checkbox") {
      value = el.checked ? "1" : "0";
    } else if (el.type === "radio") {
      if (!el.checked) return; // only store checked radio for that group
      value = el.value;
    } else {
      value = el.value;
    }
    localStorage.setItem(key, value);
  };

  const clearLocalStorageForForm = () => {
    if (!window.localStorage) return;
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LOCAL_PREFIX)) keysToRemove.push(k);
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  };

  const repopulateFormFromLocalStorage = (form) => {
    if (!form || !window.localStorage) return;
    const elements = form.elements;
    for (const el of elements) {
      if (!el.name || isSecureField(el.name)) continue;
      const key = LOCAL_PREFIX + el.name;
      const stored = localStorage.getItem(key);
      if (stored === null) continue;

      if (el.type === "checkbox") {
        el.checked = stored === "1";
      } else if (el.type === "radio") {
        el.checked = el.value === stored;
      } else {
        el.value = stored;
      }

      // Trigger existing validators / UI
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  const saveAllFormToLocalStorage = (form) => {
    if (!form || !window.localStorage) return;
    const elements = form.elements;
    for (const el of elements) {
      if (!el.name || isSecureField(el.name)) continue;
      saveFieldToLocalStorage(el);
    }
  };

  // ---------------- Banner date & live time (time-based event) ----------------
  const todayStr = byId("todayStr");
  if (todayStr) {
    const updateClock = () => {
      const now = new Date();
      const datePart = now.toLocaleDateString(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const timePart = now.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      todayStr.textContent = `${datePart} ${timePart}`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // ---------------- Form + Buttons ----------------
  const form = document.querySelector("form");
  const reviewBtn = byId("reviewBtn");
  const validateBtn = byId("validateBtn");
  const submitBtn = byId("submitBtn");
  const resetBtn = byId("resetBtn");
  const reviewPanel = byId("reviewPanel");
  const formStatus = byId("formStatus");
  let hasValidatedOnce = false;

  // Welcome / cookie UI
  const welcomeMsg = byId("welcomeMessage");
  const returningUserBar = byId("returningUserBar");
  const notYouCheckbox = byId("notYouCheckbox");
  const cookieNameSpan = byId("cookieName");
  const rememberMe = byId("rememberMe");

  // ---------------- Password match + strength ----------------
  const password = byId("password");
  const confirm = byId("confirm_password");

  const msgBox = byId("passwordMessage");
  const pLower = byId("p-lower");
  const pUpper = byId("p-upper");
  const pNum = byId("p-number");
  const pSpec = byId("p-special");
  const pLen = byId("p-length");

  const setValid = (el, ok) => {
    if (!el) return;
    el.classList.toggle("valid", ok);
    el.classList.toggle("invalid", !ok);
    el.textContent = el.textContent.replace(ok ? "❌" : "✅", ok ? "✅" : "❌");
  };

  const firstNameField = byId("firstname");
  const lastNameField = byId("lastname");
  const userIdField = byId("userid");

  const errFirst = byId("err_firstname");
  const errMid = byId("err_middleinit");
  const errLast = byId("err_lastname");
  const errPassword = byId("err_password");
  const errConfirm = byId("err_confirm");
  const errDob = byId("err_dob");
  const errSSN = byId("err_ssn");
  const errPhone = byId("err_phone");
  const errEmail = byId("err_email");
  const errAddr1 = byId("err_address1");
  const errAddr2 = byId("err_address2");
  const errCity = byId("err_city");
  const errState = byId("err_state");
  const errZip = byId("err_zip");
  const errUserId = byId("err_userid");

  // Live strength box UI
  if (password && msgBox) {
    password.addEventListener("focus", () => (msgBox.style.display = "block"));
    password.addEventListener("blur", () => (msgBox.style.display = "none"));
    password.addEventListener("input", () => {
      const v = password.value || "";
      setValid(pLower, /[a-z]/.test(v));
      setValid(pUpper, /[A-Z]/.test(v));
      setValid(pNum, /\d/.test(v));
      // allowed specials; exclude double quote explicitly
      setValid(
        pSpec,
        /[!@#$%^&*()_\-+~<>/.,`\\|[\]{}?:;=]/.test(v) && !/"/.test(v)
      );
      setValid(pLen, v.length >= 8 && v.length <= 30);
    });
  }

  // Extra password rules vs user fields
  const passwordPolicyCheck = () => {
    if (!password) return;
    const v = password.value || "";
    const uid = (userIdField?.value || "").toLowerCase();
    const fn = (firstNameField?.value || "").toLowerCase();
    const ln = (lastNameField?.value || "").toLowerCase();

    let msg = "";
    if (v.length < 8 || v.length > 30) msg = "Password must be 8–30 characters.";
    else if (!/[A-Z]/.test(v)) msg = "Include at least one uppercase letter.";
    else if (!/[a-z]/.test(v)) msg = "Include at least one lowercase letter.";
    else if (!/\d/.test(v)) msg = "Include at least one number.";
    else if (
      !/[!@#$%^&*()_\-+~<>/.,`\\|[\]{}?:;=]/.test(v) ||
      /"/.test(v)
    )
      msg = "Include a special character (no double quotes).";
    else {
      const low = v.toLowerCase();
      if (uid && (low === uid || low.includes(uid)))
        msg = "Password cannot equal/contain your user ID.";
      else if (fn && low.includes(fn))
        msg = "Password cannot contain your first name.";
      else if (ln && low.includes(ln))
        msg = "Password cannot contain your last name.";
    }

    setError(password, errPassword, msg);
  };

  if (password) {
    password.addEventListener("input", passwordPolicyCheck);
  }
  if (userIdField) userIdField.addEventListener("input", passwordPolicyCheck);
  if (firstNameField) firstNameField.addEventListener("input", passwordPolicyCheck);
  if (lastNameField) lastNameField.addEventListener("input", passwordPolicyCheck);

  if (confirm && password) {
    confirm.addEventListener("input", () => {
      const msg =
        confirm.value !== password.value ? "Passwords do not match." : "";
      setError(confirm, errConfirm, msg);
    });
  }

  // ---------------- Salary slider live value ----------------
  const salaryRange = byId("salary");
  const salaryValue = byId("salaryValue");
  if (salaryRange && salaryValue) {
    salaryValue.textContent = `$${Number(
      salaryRange.value
    ).toLocaleString()}`;
    salaryRange.addEventListener("input", () => {
      salaryValue.textContent = `$${Number(
        salaryRange.value
      ).toLocaleString()}`;
    });
  }

  // ---------------- Home Budget slider live value ----------------
  const homeBudget = byId("homeBudget");
  const homeBudgetValue = byId("homeBudgetValue");
  if (homeBudget && homeBudgetValue) {
    homeBudgetValue.textContent = `$${Number(
      homeBudget.value
    ).toLocaleString()}`;
    homeBudget.addEventListener("input", () => {
      homeBudgetValue.textContent = `$${Number(
        homeBudget.value
      ).toLocaleString()}`;
    });
  }

  // ---------------- DOB Auto-format + Validation (MM/DD/YYYY) ----------------
  const dobField = byId("dob");
  if (dobField) {
    const today = new Date();
    const maxDate = new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
    );
    const minDate = new Date(
      Date.UTC(today.getFullYear() - 120, today.getMonth(), today.getDate())
    );

    const showDobError = (msg) => setError(dobField, errDob, msg);

    const validateDob = () => {
      const v = dobField.value.trim();
      if (!v) {
        showDobError("Date of birth is required.");
        return;
      }

      const match = v.match(
        /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/(19|20)\d{2}$/
      );
      if (!match) {
        showDobError("Enter date as MM/DD/YYYY (e.g., 12/16/2001).");
        return;
      }

      const mm = parseInt(match[1], 10) - 1;
      const dd = parseInt(match[2], 10);
      const yyyy = parseInt(v.slice(6, 10), 10);

      const entered = new Date(Date.UTC(yyyy, mm, dd));

      if (entered.getUTCMonth() !== mm || entered.getUTCDate() !== dd) {
        showDobError("Enter a valid calendar date.");
        return;
      }

      if (entered.getTime() > maxDate.getTime()) {
        showDobError("Date cannot be in the future.");
      } else if (entered.getTime() < minDate.getTime()) {
        showDobError("Date cannot be more than 120 years ago.");
      } else {
        showDobError("");
      }
    };

    dobField.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "");
      if (v.length > 8) v = v.slice(0, 8);
      if (v.length > 4) v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
      else if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
      e.target.value = v;

      validateDob();
    });

    dobField.addEventListener("blur", validateDob);
  }

  // ---------------- SSN auto-format (XXX-XX-XXXX) ----------------
  const ssnField = byId("ssn");
  if (ssnField) {
    ssnField.addEventListener("input", (e) => {
      let digits = e.target.value.replace(/\D/g, "").slice(0, 9);
      let formatted = digits;
      if (digits.length > 5) {
        formatted = digits.replace(
          /(\d{3})(\d{2})(\d{0,4})/,
          "$1-$2-$3"
        );
      } else if (digits.length > 3) {
        formatted = digits.replace(/(\d{3})(\d{0,2})/, "$1-$2");
      }
      e.target.value = formatted;

      const msg = digits.length === 9 ? "" : "SSN must be exactly 9 digits.";
      setError(ssnField, errSSN, msg);
    });
  }

  // ---------------- Phone auto-format ((XXX) XXX-XXXX) ----------------
  const phoneField = byId("phone1");
  if (phoneField) {
    phoneField.addEventListener("input", () => {
      const raw = phoneField.value.replace(/\D/g, "").slice(0, 10);
      const formatted =
        raw.length > 6
          ? `(${raw.slice(0, 3)}) ${raw.slice(3, 6)}-${raw.slice(6)}`
          : raw.length > 3
          ? `(${raw.slice(0, 3)}) ${raw.slice(3)}`
          : raw.length > 0
          ? `(${raw}`
          : "";
      phoneField.value = formatted;

      const msg =
        raw.length < 10 ? "Please enter a valid 10-digit phone number." : "";
      setError(phoneField, errPhone, msg);
    });
  }

  // ---------------- Email validation (name@domain.tld, forced lowercase) ----------------
  const emailField = byId("email");
  if (emailField) {
    const checkEmail = () => {
      const vRaw = emailField.value.trim();
      const v = vRaw.toLowerCase();
      emailField.value = v;
      const ok = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v);
      const msg =
        v === ""
          ? "Email is required."
          : ok
          ? ""
          : "Enter a valid email address (name@domain.tld).";
      setError(emailField, errEmail, msg);
    };

    emailField.addEventListener("input", checkEmail);
    emailField.addEventListener("blur", checkEmail);
  }

  // ---------------- Address validations ----------------
  const addr1 = byId("address1");
  const addr2 = byId("address2");
  const city = byId("city");
  const state = byId("state");
  const zip = byId("zip");

  if (addr1) {
    addr1.addEventListener("input", () => {
      const v = addr1.value.trim();
      const msg =
        v.length >= 2 && v.length <= 30
          ? ""
          : "Address Line 1 must be 2–30 characters.";
      setError(addr1, errAddr1, msg);
    });
  }

  if (addr2) {
    addr2.addEventListener("input", () => {
      const v = addr2.value.trim();
      const msg =
        v.length === 0 || (v.length >= 2 && v.length <= 30)
          ? ""
          : "Address Line 2 must be 2–30 characters if provided.";
      setError(addr2, errAddr2, msg);
    });
  }

  if (city) {
    city.addEventListener("input", () => {
      const v = city.value.trim();
      const ok = /^(?=.{2,30}$)[A-Za-z .'\-]+$/.test(v);
      const msg = ok
        ? ""
        : "City must be 2–30 characters: letters, spaces, .' - only.";
      setError(city, errCity, msg);
    });
  }

  if (state) {
    state.addEventListener("change", () => {
      const msg = state.value ? "" : "Please select a state.";
      setError(state, errState, msg);
    });
  }

  if (zip) {
    zip.addEventListener("input", () => {
      let v = zip.value.replace(/\D/g, "");
      if (v.length > 5) v = v.slice(0, 5);
      zip.value = v;
      const msg = v.length === 5 ? "" : "Enter exactly 5 digits for ZIP code.";
      setError(zip, errZip, msg);
    });
  }

  // ---------------- User ID ----------------
  if (userIdField) {
    userIdField.addEventListener("blur", () => {
      userIdField.value = (userIdField.value || "").toLowerCase().trim();
    });
    userIdField.addEventListener("input", () => {
      const v = userIdField.value;
      const ok = /^[A-Za-z][A-Za-z0-9_-]{4,19}$/.test(v);
      const msg = ok
        ? ""
        : "User ID must be 5–20 chars, start with a letter, and use only letters, numbers, _ or -.";
      setError(userIdField, errUserId, msg);
    });
  }

  // ---------------- Names (final) ----------------

  // First: letters, apostrophes, dashes (1–30)
  if (firstNameField) {
    firstNameField.addEventListener("input", () => {
      const v = firstNameField.value.trim();
      const ok = /^[A-Za-z'-]{1,30}$/.test(v);
      const msg = ok
        ? ""
        : "First name: 1–30 characters; letters, apostrophes, dashes only.";
      setError(firstNameField, errFirst, msg);
    });
  }

  // Middle: blank or exactly 1 letter
  const middleInitField = byId("middleinit");
  if (middleInitField) {
    middleInitField.addEventListener("input", () => {
      const v = middleInitField.value.trim();
      const ok = v === "" || /^[A-Za-z]$/.test(v);
      const msg = ok ? "" : "Middle initial: only one letter allowed.";
      setError(middleInitField, errMid, msg);
    });
  }

  // Last: letters/apostrophes/dashes with optional 2nd/3rd/4th/5th
  if (lastNameField) {
    lastNameField.addEventListener("input", () => {
      const v = lastNameField.value.trim();
      const okLen = v.length >= 1 && v.length <= 30;
      const pattern = /^[A-Za-z' -]*([2-5](?:nd|rd|th))?[A-Za-z' -]*$/;
      const ok = okLen && pattern.test(v);
      const msg = ok
        ? ""
        : "Last name: letters, apostrophes, dashes, and optional suffixes 2nd–5th (e.g., 'Smith 3rd').";
      setError(lastNameField, errLast, msg);
    });
  }

  // ---------------- Fetch API for states (with try/catch) ----------------
  (async () => {
    if (!state) return;
    try {
      const resp = await fetch("states-options.html");
      if (!resp.ok) throw new Error("HTTP error " + resp.status);
      const optionsHtml = await resp.text();
      state.innerHTML = optionsHtml;
    } catch (err) {
      console.error("Error loading state options via Fetch API:", err);
      // fallback minimal list
      state.innerHTML = `
        <option value="">Select…</option>
        <option>TX</option>
        <option>CA</option>
        <option>NY</option>
      `;
    }
  })();

  // ---------------- Central validation helpers ----------------
  const runFieldValidators = () => {
    const fieldsToInputIds = [
      "firstname",
      "middleinit",
      "lastname",
      "dob",
      "ssn",
      "phone1",
      "email",
      "address1",
      "address2",
      "city",
      "zip",
      "userid",
      "password",
      "confirm_password",
    ];

    fieldsToInputIds.forEach((id) => {
      const el = byId(id);
      if (el) {
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    if (state) {
      state.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  const updateSubmitState = () => {
    if (!form || !submitBtn) return;
    const currentlyValid = form.checkValidity();
    if (hasValidatedOnce && currentlyValid) {
      submitBtn.hidden = false;
      submitBtn.disabled = false;
    } else {
      submitBtn.hidden = true;
      submitBtn.disabled = true;
    }
  };

  const validateAll = () => {
    if (!form) return false;

    runFieldValidators();

    const isValid = form.checkValidity();
    hasValidatedOnce = isValid; // only treat as "validated" when clean

    updateSubmitState();

    if (formStatus) {
      if (isValid) {
        formStatus.textContent =
          "All information looks good. You may now submit the form.";
        formStatus.classList.remove("error");
        formStatus.classList.add("ok");
      } else {
        formStatus.textContent =
          "Please review the highlighted fields above and correct any errors.";
        formStatus.classList.remove("ok");
        formStatus.classList.add("error");
      }
    }

    if (!isValid) {
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid && typeof firstInvalid.focus === "function") {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    return isValid;
  };

  // ---------------- Review Panel population ----------------
  const populateReviewPanel = () => {
    if (!reviewPanel || !form) return;

    const fd = new FormData(form);
    const get = (n) => fd.get(n) || "";
    const r = (id) => byId(id);

    // Name
    if (r("r_name")) {
      const name = `${get("firstname")} ${get("middleinit") || ""} ${get(
        "lastname"
      )}`
        .replace(/\s+/g, " ")
        .trim();
      r("r_name").textContent = name;
    }

    // DOB
    if (r("r_dob")) r("r_dob").textContent = get("dob");

    // Email / Phone
    if (r("r_email")) r("r_email").textContent = get("email");
    if (r("r_phone")) r("r_phone").textContent = get("phone1");

    // Address
    const a1 = get("address1") || get("addr1") || "";
    const a2 = get("address2") || get("addr2") || "";
    const cityVal = get("city");
    const stateVal = get("state");
    const zipRaw = (get("zip") || "").replace(/[^\d]/g, "");
    const zip5 = zipRaw.slice(0, 5);

    if (r("r_addr1")) r("r_addr1").textContent = a1;
    if (r("r_addr2")) r("r_addr2").textContent = a2;
    if (r("r_city_state_zip"))
      r("r_city_state_zip").textContent = `${cityVal}, ${stateVal} ${zip5}`.trim();

    // History
    const history = [];
    ["chickenpox", "measles", "mumps", "covid19", "tetanus"].forEach((n) => {
      const val = fd.get(n);
      if (val) history.push(val);
    });
    if (r("r_history")) r("r_history").textContent = history.join(", ") || "None";

    // Vaccinated
    if (r("r_vax")) r("r_vax").textContent = get("vaccinated") || "N/A";

    // Salary
    if (r("r_salary")) {
      const sv = byId("salaryValue");
      r("r_salary").textContent = sv ? sv.textContent : "";
    }

    // Home Budget
    if (r("r_homeBudget")) {
      const hv = byId("homeBudgetValue");
      r("r_homeBudget").textContent = hv ? hv.textContent : "";
    }

    // Symptoms
    if (r("r_symptoms")) r("r_symptoms").textContent = get("symptoms") || "None";

    // User ID (lowercased)
    if (r("r_userid"))
      r("r_userid").textContent = (get("userid") || "").toLowerCase();

    // Password (debug only – not for real production)
    if (r("r_password")) r("r_password").textContent = get("password");

    reviewPanel.hidden = false;
    reviewPanel.scrollIntoView({ behavior: "smooth" });
  };

  // ---------------- "Remember Me" + cookie-based welcome ----------------
  const initUserFromCookie = () => {
    const storedName = getCookie(COOKIE_NAME);
    if (storedName) {
      if (welcomeMsg)
        welcomeMsg.textContent = `Welcome back, ${storedName}!`;
      if (firstNameField) firstNameField.value = storedName;
      if (cookieNameSpan) cookieNameSpan.textContent = storedName;
      if (returningUserBar) returningUserBar.hidden = false;

      // They are considered the same user unless they say "Not Jake"
      repopulateFormFromLocalStorage(form);
    } else {
      if (welcomeMsg) welcomeMsg.textContent = "Welcome, new user!";
      if (returningUserBar) returningUserBar.hidden = true;
    }
  };

  initUserFromCookie();

  if (notYouCheckbox) {
    notYouCheckbox.addEventListener("change", () => {
      if (!notYouCheckbox.checked) return;
      // User says "Not Jake" -> start over
      eraseCookie(COOKIE_NAME);
      clearLocalStorageForForm();
      if (form) form.reset();
      if (welcomeMsg) welcomeMsg.textContent = "Welcome, new user!";
      if (returningUserBar) returningUserBar.hidden = true;
      notYouCheckbox.checked = false;
      if (reviewPanel) reviewPanel.hidden = true;
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.classList.remove("ok", "error");
      }
      updateSubmitState();
    });
  }

  if (rememberMe) {
    rememberMe.addEventListener("change", () => {
      if (!rememberMe.checked) {
        // Stop remembering this user, clear local data
        eraseCookie(COOKIE_NAME);
        clearLocalStorageForForm();
      } else {
        // Turned back on, if we already have a name, save cookie/local data
        if (firstNameField && firstNameField.value.trim()) {
          setCookie(COOKIE_NAME, firstNameField.value.trim(), 48);
          saveAllFormToLocalStorage(form);
        }
      }
    });
  }

  // Auto-save non-secure fields to localStorage when leaving fields
  if (form && window.localStorage) {
    for (const el of form.elements) {
      if (!el.name || isSecureField(el.name)) continue;
      const evName =
        el.tagName === "TEXTAREA" || el.type === "text" ? "blur" : "change";
      el.addEventListener(evName, () => saveFieldToLocalStorage(el));
    }
  }

  // ---------------- Button wiring ----------------
  if (validateBtn && form) {
    validateBtn.addEventListener("click", (e) => {
      e.preventDefault();
      validateAll();
    });
  }

  if (reviewBtn && form) {
    reviewBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!validateAll()) return; // only review when fully valid
      populateReviewPanel();
    });
  }

  if (resetBtn && form) {
    resetBtn.addEventListener("click", () => {
      // Clear local data but keep cookie; next load will repopulate if still remembered
      clearLocalStorageForForm();
      if (reviewPanel) reviewPanel.hidden = true;
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.classList.remove("ok", "error");
      }
      updateSubmitState();
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      if (!validateAll()) {
        e.preventDefault();
      } else {
        // Form is valid: handle Remember Me / cookie + localStorage
        if (rememberMe && rememberMe.checked && firstNameField) {
          const name = firstNameField.value.trim();
          if (name) {
            setCookie(COOKIE_NAME, name, 48); // 48 hours expiry
            saveAllFormToLocalStorage(form);
          }
        } else {
          eraseCookie(COOKIE_NAME);
          clearLocalStorageForForm();
        }
      }
    });

    // Dynamic checks while typing – keep submit in sync AFTER first successful validate
    form.addEventListener("input", (e) => {
      if (!form.contains(e.target)) return;
      updateSubmitState();
    });
  }
});
