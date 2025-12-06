console.log("🐇 RabbittAI content script loaded on:", location.href);

// =====================================================
// PRODUCT PAGE DETECTION — AUTO-DETECT FOR ALL SITES
// =====================================================

const isAmazon =
  /amazon\./.test(location.href) &&
  (/\/dp\//.test(location.href) || /gp\/product/.test(location.href));

const isFlipkart = /flipkart\.com/.test(location.href) && /\/p\//.test(location.href);
const isMyntra = /myntra\.com/.test(location.href) && /\/[a-z0-9-]+\/\d+/.test(location.href);
const isAjio = /ajio\.com/.test(location.href) && /\/p\//.test(location.href);
const isShopify = /\/products\//.test(location.href);
const isNykaa = /nykaa\.com/.test(location.href) && /\/p\/\d+/.test(location.href);
const isMeesho = /meesho\.com/.test(location.href) && /\/p\//.test(location.href);

const IS_PRODUCT_PAGE =
  isAmazon || isFlipkart || isMyntra || isAjio || isShopify || isNykaa || isMeesho;

if (!IS_PRODUCT_PAGE) {
  console.log("⛔ Not a product page — skipping ingest");
} else {
  console.log("✅ Product page detected — scraping…");

  // =====================================================
  // SCRAPER HELPERS
  // =====================================================

  function getText(selector) {
    return document.querySelector(selector)?.innerText.trim() || "";
  }

  function extractPrice(text) {
    let num = text.replace(/[^0-9]/g, "");
    return num ? parseInt(num) : 0;
  }

  function extractTags(str) {
    if (!str) return "";
    return str
      .toLowerCase()
      .split(/[\s,.-]+/)
      .filter((w) => w.length > 4)
      .slice(0, 5)
      .join(", ");
  }

  // =====================================================
  // DOMAIN-SPECIFIC SCRAPERS
  // =====================================================

  function scrapeAmazon() {
    return {
      title: getText("#productTitle"),
      price: extractPrice(
        getText(".a-price .a-offscreen") ||
          getText("#priceblock_ourprice") ||
          getText("#priceblock_dealprice")
      ),
      description: getText("#feature-bullets") || getText("#productDescription"),
      tags: extractTags(
        getText("#productTitle") + " " + getText("#feature-bullets")
      ),
    };
  }

  function scrapeFlipkart() {
    return {
      title: getText("span.VU-ZEz") || getText("span.B_NuCI"),
      price: extractPrice(getText("div.Nx9bqj") || getText("._30jeq3")),
      description: getText("div._1mXcCf") || "",
      tags: extractTags(getText("span.B_NuCI")),
    };
  }

  function scrapeMyntra() {
    return {
      title: getText(".pdp-title"),
      price: extractPrice(getText(".pdp-price") || getText(".pdp-discount-price")),
      description: getText(".pdp-description-container") || "",
      tags: extractTags(getText(".pdp-title")),
    };
  }

  function scrapeAjio() {
    return {
      title: getText(".prod-name") || getText(".fnl-prod-name"),
      price: extractPrice(getText(".prod-price") || getText(".price")),
      description: getText(".prod-content") || "",
      tags: extractTags(getText(".prod-name")),
    };
  }

  function scrapeShopify() {
    return {
      title: getText("h1.product__title"),
      price: extractPrice(getText(".product__price")),
      description: getText(".product-single__description") || "",
      tags: extractTags(getText("h1.product__title")),
    };
  }

  function scrapeNykaa() {
    return {
      title: getText("h1"),
      price: extractPrice(getText(".css-12siegj") || getText(".css-1jz8yig")),
      description: getText(".css-1m0xp8d") || "",
      tags: extractTags(getText("h1")),
    };
  }

  function scrapeMeesho() {
    return {
      title: getText("h1"),
      price: extractPrice(getText("h2") || ""),
      description: "",
      tags: extractTags(getText("h1")),
    };
  }

  // =====================================================
  // UNIVERSAL SCRAPER SELECTOR
  // =====================================================

  function scrapeUniversal() {
    if (isAmazon) return scrapeAmazon();
    if (isFlipkart) return scrapeFlipkart();
    if (isMyntra) return scrapeMyntra();
    if (isAjio) return scrapeAjio();
    if (isShopify) return scrapeShopify();
    if (isNykaa) return scrapeNykaa();
    if (isMeesho) return scrapeMeesho();
    return null;
  }

  // =====================================================
  // RUN SCRAPER + SEND TO BACKEND
  // =====================================================

  setTimeout(() => {
    const scraped = scrapeUniversal();

    if (!scraped || !scraped.title) {
      console.log("⚠️ No data scraped.");
      return;
    }

    const payload = {
      source_url: location.href,
      timestamp: Date.now(),
      ...scraped,
    };

    console.log("📦 Sending scraped data:", payload);

    chrome.runtime.sendMessage({
      type: "INGEST_PRODUCT",
      payload,
    });
  }, 2000);
}
