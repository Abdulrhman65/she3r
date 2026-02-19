// المتغيرات  /
let allPoems = [];      // لتخزين القصائد 
let filteredPoems = [];   // لتخزين نتائج البحث أو الفلترة
let poemsLimit = 15;    // عدد القصائد في الدفعة التي يتم عرضها في كل مرة
let currentIndex = 0;   // مؤشر لمكان التوقف


// (Dark Mode)  //
function initDarkMode() {
    if (localStorage.getItem("Mode") === "dark-mode") {
        document.body.classList.add("dark-mode");
        let moon = document.getElementById("moon");
        if (moon) moon.classList.replace("fa-moon", "fa-sun");
    }
}

function toggleMode() {
    let moon = document.getElementById("moon");
    if (!moon) return;
    moon.addEventListener("click", () => {
        if (document.body.classList.contains("dark-mode")) {
            document.body.classList.remove("dark-mode");
            localStorage.setItem("Mode", "light-mode");
            moon.classList.replace("fa-sun", "fa-moon");
        } else {
            document.body.classList.add("dark-mode");
            moon.classList.replace("fa-moon", "fa-sun");
            localStorage.setItem("Mode", "dark-mode");
        }
    });
}

//  جلب البيانات   /

async function getPoems() {
    try {
        const response = await fetch('../Arabic_Poetry_Dataset.csv');
        const csvData = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvData, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => resolve(results.data),
                error: (error) => reject(error)
            });
        });
    } catch (err) {
        console.error("فشل تحميل ملف CSV:", err);
    }
}

//  عرض البيانات   /

async function displayData() {
    try {
        allPoems = await getPoems();
        filteredPoems = [...allPoems];
        setupTypeFilter();
        currentIndex = 0;

        let poemContainer = document.getElementById("poem");
        if (!poemContainer) return;

        poemContainer.innerHTML = ""; 
        currentIndex = 0;           
        
        loadMorePoems();            // تحميل أول دفعة
        setupLoadMoreButton();      // تجهيز زر عرض المزيد
        
        setupSearch();             // تفعيل البحث الذكي
        setupTypeFilter();         // تفعيل الفلترة
        
    } catch (err) {
        console.error("خطأ في عرض البيانات:", err);
    }
}

//  عرض المزيد   /
function loadMorePoems() {
    let poemContainer = document.getElementById("poem");
    if (!poemContainer) return;

    const nextBatch = filteredPoems.slice(currentIndex, currentIndex + poemsLimit);
    
    nextBatch.forEach((poem) => {
        createPoemCard(poem, poemContainer);
    });

    currentIndex += poemsLimit;

    let loadMoreBtn = document.getElementById("load-more-btn");
    if (currentIndex >= allPoems.length && loadMoreBtn) {
        loadMoreBtn.style.display = "none";
    }

    setupFavorites(); // تفعيل أزرار المفضلة للكروت الجديدة
}

// دالة مساعدة لإنشاء الكرت (معدلة لتناسب الأعمدة الجديدة)
function createPoemCard(poem, container) {
    let card = document.createElement("section");
    card.classList.add("poem-card");
    
    let favorites = JSON.parse(localStorage.getItem("allFavorites")) || [];
    let poemId = poem.poem_title; 
    let isFav = favorites.some(f => f.poem_title === poemId);
    let heartClass = isFav ? "fa-solid loved" : "fa-regular";
    if (document.getElementById("search")){
    card.innerHTML = `
        <div class="poem-card-header">
            <div>
                <a href="./HTML/poem.html?id=${encodeURIComponent(poemId)}"><h1 class="titlee">${poem.poem_title || 'بدون عنوان'}</h1></a>
                <h4 class="poem-type">${poem.poet_era || 'عام'}</h4>
            </div>
            <div>
                <i class="${heartClass} fa-heart fav-btn" data-id="${poemId}"></i>
            </div>
        </div>
        <div class="poem-card-body">
            <h3>الشاعر: ${poem.poet_name}</h3>
        </div>
        <div class="poem-card-footer">
            <i class="fa-solid fa-feather-pointed"></i>
            <h3>${poem.poem_count || ''}</h3>
        </div>
        <div class="poem-card-action">
            <a href="./HTML/poem.html?id=${encodeURIComponent(poemId)}">عرض القصيدة</a>
        </div>
    `;
    } else {
        card.innerHTML = `
        <div class="poem-card-header">
            <div>
                <a href="./poem.html?id=${encodeURIComponent(poemId)}"><h1 class="titlee">${poem.poem_title || 'بدون عنوان'}</h1></a>
                <h4 class="poem-type">${poem.poet_era || 'عام'}</h4>
            </div>
            <div>
                <i class="${heartClass} fa-heart fav-btn" data-id="${poemId}"></i>
            </div>
        </div>
        <div class="poem-card-body">
            <h3>الشاعر: ${poem.poet_name}</h3>
        </div>
        <div class="poem-card-footer">
            <i class="fa-solid fa-feather-pointed"></i>
            <h3>${poem.poem_count || ''}</h3>
        </div>
        <div class="poem-card-action">
            <a href="./poem.html?id=${encodeURIComponent(poemId)}">عرض القصيدة</a>
        </div>
    `;
}
    container.appendChild(card);
}

function setupLoadMoreButton() {
    if (document.getElementById("load-more-btn")) return;

    let loadMoreBtn = document.createElement("button");
    loadMoreBtn.id = "load-more-btn";
    loadMoreBtn.innerText = "عرض المزيد ...";
    loadMoreBtn.classList.add("load-more-style"); 

    loadMoreBtn.addEventListener("click", loadMorePoems);
    document.getElementById("poem").after(loadMoreBtn);
}

//  المفضلة  /
function setupFavorites() {
    let heartIcons = document.querySelectorAll(".fav-btn");
    heartIcons.forEach(icon => {
        icon.onclick = () => {
            let pId = icon.getAttribute("data-id");
            let currentPoem = allPoems.find(p => p.poem_title === pId);
            let favorites = JSON.parse(localStorage.getItem("allFavorites")) || [];

            if (icon.classList.contains("fa-regular")) {
                icon.classList.replace("fa-regular", "fa-solid");
                icon.classList.add("loved");
                favorites.push(currentPoem);
            } else {
                icon.classList.replace("fa-solid", "fa-regular");
                icon.classList.remove("loved");
                favorites = favorites.filter(p => p.poem_title !== pId);
            }
            localStorage.setItem("allFavorites", JSON.stringify(favorites));
        };
    });
}

function fav() {
    let favContainer = document.getElementById("fav");
    if (!favContainer) return;

    let favArray = JSON.parse(localStorage.getItem("allFavorites")) || [];
    favContainer.innerHTML = "";

    if (favArray.length === 0) {
        favContainer.innerHTML = "<h2 style='text-align:center; color:gray;'>قائمة المفضلة فارغة</h2>";
        return;
    }

    favArray.forEach(poem => {
        createPoemCard(poem, favContainer);
    });
    setupFavorites();
}

function removeTashkeel(text) {
    if (!text) return "";
    return text.replace(/[\u064B-\u0652]/g, "");
}

//  البحث   /
function setupSearch() {
    let searchInput = document.getElementById("search");
    if (!searchInput) return;

    searchInput.addEventListener("input", () => {
        setTimeout(() => {
            let filterText = removeTashkeel(searchInput.value.toLowerCase().trim());
            let poemContainer = document.getElementById("poem");
            let loadMoreBtn = document.getElementById("load-more-btn");
        
        currentIndex = 0;
        poemContainer.innerHTML = "";

        if (filterText === "") {
            displayData(); 
            return;
        }

        filteredPoems = allPoems.filter(p => 
            removeTashkeel(p.poem_title || "").toLowerCase().includes(filterText) || 
            removeTashkeel(p.poet_name || "").toLowerCase().includes(filterText)
        );

        if (loadMoreBtn) {
            loadMoreBtn.style.display = filteredPoems.length > poemsLimit ? "block" : "none";
        }

        if (filteredPoems.length === 0) {
            poemContainer.innerHTML = "<h2 style='text-align:center; color:gray;'>لا توجد نتائج مطابقة</h2>";
            return;
            loadMoreBtn.style.display = "none";
        }
        loadMorePoems();
        },500);

        
        
        if (typeof applyRevealEffect === "function") applyRevealEffect();
        setupFavorites();
    });
}

function setupTypeFilter() {
    let typeFilter = document.getElementById("tags-select");
    if (!typeFilter || allPoems.length === 0) return;

    // 1. حساب الإحصائيات (عدد القصائد لكل عصر)
    const eraCounts = allPoems.reduce((acc, poem) => {
        if (poem.poet_era) {
            acc[poem.poet_era] = (acc[poem.poet_era] || 0) + 1;
        }
        return acc;
    }, {});

    // 2. بناء القائمة ديناميكياً
    typeFilter.innerHTML = '<option value="all">كل العصور</option>';
    Object.keys(eraCounts).forEach(era => {
        let option = document.createElement("option");
        option.value = era;
        option.innerText = `${era} (${eraCounts[era]})`;
        typeFilter.appendChild(option);
    });

    let savedType = localStorage.getItem("selectedType");
    if (savedType && savedType !== "all") {
        typeFilter.value = savedType; // ضبط شكل القائمة
        // تطبيق الفلترة برمجياً فوراً
        filteredPoems = allPoems.filter(p => p.poet_era === savedType);
        
        // إعادة رسم البيانات بناءً على الفلتر المحفوظ
        let poemContainer = document.getElementById("poem");
        if (poemContainer) {
            currentIndex = 0;
            poemContainer.innerHTML = "";
            loadMorePoems();
        }
    }

    // 4. مراقبة التغيير اليدوي من المستخدم
    typeFilter.addEventListener("change", () => {
        let selected = typeFilter.value;
        let poemContainer = document.getElementById("poem");
        let loadMoreBtn = document.getElementById("load-more-btn");

        currentIndex = 0;
        poemContainer.innerHTML = "";
        localStorage.setItem("selectedType", selected);

        if (selected === "all") {
            filteredPoems = [...allPoems];
        } else {
            filteredPoems = allPoems.filter(p => p.poet_era === selected);
        }

        if (loadMoreBtn) {
            loadMoreBtn.style.display = filteredPoems.length > poemsLimit ? "block" : "none";
        }

        loadMorePoems();
        if (typeof applyRevealEffect === "function") applyRevealEffect();
        setupFavorites();
    });
}

// دالة عرض القصيدة  /
async function loadDynamicPoem() {
    const urlParams = new URLSearchParams(window.location.search);
    const poemId = urlParams.get('id');
    if (!poemId) return;

    const poems = await getPoems(); 
    const poem = poems.find(p => p.poem_title === decodeURIComponent(poemId));

    if (poem && poem.poem_text) {
        if (document.getElementById("title")) document.getElementById("title").innerText = poem.poem_title;
        if (document.getElementById("page-title")) document.getElementById("page-title").innerText = poem.poem_title;

        const tagsContainer = document.getElementById("tags");
        if (tagsContainer) {
            let tags = poem.poem_tags;
            tagsContainer.innerText = tags;
        }
        const contentContainer = document.getElementById("poem-content");
        contentContainer.innerHTML = "";

    
        const lines = poem.poem_text.split('\n');
        
        lines.forEach((line) => {
            if (line.trim() !== "") {
                const lineDiv = document.createElement("p");

                if(lines.indexOf(line) % 2 === 0) {
                    lineDiv.classList.add("even-line");
                } else {
                    lineDiv.classList.add("odd-line");
                }
                lineDiv.classList.add("poem-line");

                lineDiv.innerText = line.trim();
                contentContainer.appendChild(lineDiv);
            }
        });
    }
}

// --- 9. القائمة الجانبية وتنسيقات التشغيل ---
function sideMenu() {
    let menuBtn = document.getElementById("menu");
    let menu = document.querySelector(".side-menu");
    if (menuBtn && menu) {
        menuBtn.addEventListener("click", () => menu.classList.toggle("hidden"));
        menu.addEventListener("mouseleave", () => menu.classList.add("hidden"));
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initDarkMode(); 
    toggleMode();
    sideMenu();

    if (document.getElementById("poem")) {
        displayData(); 
    } else if (document.getElementById("fav")) {
        fav(); 
    } else if (document.getElementById("poem-content")) {
        loadDynamicPoem(); 
    }
});