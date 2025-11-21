"use strict";

// DOM Element Selections
const data = document.getElementById("data");
const mealDetails = document.getElementById("mealDetails");
const categoriesContainer = document.getElementById("categories");
const categoriesList = document.getElementById("categoriesList");
const areaContainer = document.getElementById("area");
const areaList = document.getElementById("areaList");
const ingredientsContainer = document.getElementById("ingredients");
const ingredientsList = document.getElementById("ingredientsList");
const loadingScreen = document.getElementById("loading");
const sideNav = document.querySelector(".side-nav");
const sideNavInner = document.querySelector(".side-nav-inner");
const openIcon = document.getElementById("openIcon");
const closeIcon = document.getElementById("closeIcon");
const menuIconBtn = document.querySelector(".menuIcon");
const themeBtn = document.getElementById("theme");
const searchContainer = document.getElementById("search");
const contactContainer = document.getElementById("contact");
const submitBtn = document.getElementById("submitBtn");

// Form Warning Elements 
const nameWarning = document.getElementById("nameWarning");
const emailWarning = document.getElementById("emailWarning");
const phoneWarning = document.getElementById("phoneWarning");
const ageWarning = document.getElementById("ageWarning");
const passwordWarning = document.getElementById("passwordWarning");
const rePasswordWarning = document.getElementById("rePasswordWarning");

// --- Initial Load and Setup ---
document.addEventListener("DOMContentLoaded", () => {
    // 1. Initial Loading Screen Fade Out
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        document.body.style.overflow = "auto";
    }, 300); 

    // 2. Initial Side Nav Setup
    const left = sideNavInner.offsetWidth;
    sideNav.style.left = `-${left}px`;
    closeIcon.style.display = 'none';
    document.querySelectorAll(".side-nav ul li").forEach(li => {
        li.style.top = '150px';
    });

    // 3. Initial Meal Load
    getCategoryMeals("Seafood");
});

// --- Utility Functions for Loading and Modals ---

function showLoading() {
    loadingScreen.style.display = 'flex';
    setTimeout(() => { loadingScreen.style.opacity = '1'; }, 10); 
}

function hideLoading() {
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
        loadingScreen.style.display = 'none';
    }, 300);
}

/**
 * Shows a fixed container (overlay) and hides the main data
 * @param {HTMLElement} container - The container element to show.
 */
function showContainer(container) {
    // 1. Hide the main meal view to avoid conflicts
    data.style.display = 'none'; 
    
    // 2. Show container (setting display first, then opacity for transition)
    container.style.display = 'flex'; 
    setTimeout(() => {
        container.style.opacity = '1';
    }, 10);
}

/**
 * Hides a fixed container and shows main data
 * @param {HTMLElement} container - The container element to hide.
 */
function hideContainer(container) {
    container.style.opacity = '0';
    setTimeout(() => {
        container.style.display = 'none';
        // Show main data display when returning to home view
        data.style.display = 'flex'; 
    }, 300);
}

// @ ====================> SIDE-NAV <==============================

const left = sideNavInner.offsetWidth;

function closeSideNav() {
    sideNav.style.left = `-${left}px`;
    closeIcon.style.display = 'none';
    openIcon.style.display = 'block';

    document.querySelectorAll(".side-nav ul li").forEach((li, i) => {
        setTimeout(() => {
            li.style.top = '150px';
        }, i * 80);
    });
}

function openSideNav() {
    sideNav.style.left = '0px';
    closeIcon.style.display = 'block';
    openIcon.style.display = 'none';

    document.querySelectorAll(".side-nav ul li").forEach((li, i) => {
        setTimeout(() => {
            li.style.top = '0px';
        }, (i + 2) * 80);
    });
}

menuIconBtn.addEventListener('click', () => {
    if (window.getComputedStyle(sideNav).left === "0px") {
        closeSideNav();
    } else {
        openSideNav();
    }
});

themeBtn.addEventListener('click', () => {
    let mode = document.body.getAttribute("data-bs-theme");
    const themeSpan = themeBtn.querySelector("span");
    if (mode === "dark") {
        document.body.setAttribute("data-bs-theme", "light");
        themeSpan.textContent = "theme: Light";
    } else {
        document.body.setAttribute("data-bs-theme", "dark");
        themeSpan.textContent = "theme: Dark";
    }
});

// @ <==================================================>

// ? ====================> NAVIGATION EVENT HANDLERS <==============================

document.getElementById("categoriesLink").addEventListener('click', () => {
    getCategories();
    closeSideNav();
});
document.getElementById("areaLink").addEventListener('click', () => {
    getArea();
    closeSideNav();
});
document.getElementById("ingredientsLink").addEventListener('click', () => {
    getIngredients();
    closeSideNav();
});
document.getElementById("searchLink").addEventListener('click', () => {
    closeSideNav();
    showContainer(searchContainer);
});
document.getElementById("contactUs").addEventListener('click', () => {
    closeSideNav();
    showContainer(contactContainer);
});

// Close buttons for sections
document.getElementById("closeCategories").addEventListener('click', () => hideContainer(categoriesContainer));
document.getElementById("closeArea").addEventListener('click', () => hideContainer(areaContainer));
document.getElementById("closeIngredients").addEventListener('click', () => hideContainer(ingredientsContainer));
document.getElementById("closeSearch").addEventListener('click', () => hideContainer(searchContainer));
document.getElementById("closeContact").addEventListener('click', () => hideContainer(contactContainer));


// ? ====================> MEALS & API <==============================

function displayMeals(meals) {
    if (!meals) {
        data.innerHTML = '<div class="col-12"><h3 class="text-white text-center">No meals found. Try a different search.</h3></div>';
        data.style.display = 'flex'; 
        return;
    }
    data.innerHTML = meals
        .map(
            (meal) => `<div class="col-md-3">
                    <div class="card rounded-2" onclick="getMealDetails('${meal.idMeal}')">
                        <img src="${meal.strMealThumb}" alt="Meal" />
                        <div class="overlay text-center">
                        <h5 class="fs-5 text-white">${meal.strMeal}</h5>
                    </div>
                </div>
            </div>`
        )
        .join("");
        data.style.display = 'flex';
}

async function getCategoryMeals(category) {
    showLoading();
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`
    );
    response = await response.json();
    displayMeals(response.meals ? response.meals.slice(0, 20) : []);
    hideLoading();
}

async function getMealDetails(mealID) {
    showLoading();
    
    // 1. Show the Modal/Overlay
    data.style.display = 'none';
    mealDetails.style.display = 'flex';
    setTimeout(() => { mealDetails.style.opacity = '1'; }, 10);
    
    // 2. Fetch the specific meal details using the lookup endpoint
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`
    );
    response = await response.json();

    // 3. Inject the data into the modal structure
    displayMealDetails(response.meals[0]); 

    hideLoading();
}

function displayMealDetails(meal) {
    
    let ingredients = "";

    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`]) {
            ingredients += `<li class="alert alert-light m-1 py-1 px-2">${
                meal[`strMeasure${i}`]
            } ${meal[`strIngredient${i}`]}</li>`;
        }
    }
    
    let tags = meal.strTags?.split(",")?.filter(tag => tag.trim() !== '') ?? [];
    let tagsStr = "";

    for (let i = 0; i < tags.length; i++) {
        tagsStr += `<li class="alert alert-light m-1 py-1 px-2">${tags[i]}</li>`;
    }

    
    let box = `
    <div class="bg-body-tertiary rounded-3 shadow p-5 overflow-auto">
    <i
        id="closeBtn"
        class="fa-solid fa-xmark p-3 rounded-3 shadow text-dark fs-5 cursor-pointer"
        onclick="closeMealDetails()"
    ></i>
    <div class="row">
        <div class="col-md-4 mb-3 mb-md-0">
            <div>
                <img
                    src="${meal.strMealThumb}"
                    alt="meal"
                    class="img-fluid rounded-3 shadow border"
                />
                <h2 class="mt-2 text-warning fw-bold">${meal.strMeal}</h2>
            </div>
        </div>
        <div class="col-md-8">
            <h3 class="fw-bold text-warning">Instructions</h3>
            <p>${meal.strInstructions}</p>
            <h5 class="mt-2">
                <span class="fw-bold text-warning">Area : </span>${meal.strArea}
            </h5>
            <h5 class="mt-2">
                <span class="fw-bold text-warning">Category : </span>${meal.strCategory}
            </h5>
            <h5 class="mt-2 fw-bold text-warning">Recipes :</h5>
            <ul class="list-unstyled d-flex g-3 flex-wrap"> ${ingredients} </ul>
            <h5 class="mt-2 fw-bold text-warning">Tags :</h5>
            <ul class="list-unstyled d-flex g-3 flex-wrap"> ${tagsStr} </ul>
            <a target="_blank" href="${meal.strSource}" class="btn btn-primary mt-2 me-1">
                <i class="fa-solid fa-link me-2"></i>Source
            </a>
            <a target="_blank" href="${meal.strYoutube}" class="btn btn-danger mt-2">
                <i class="fa-brands fa-youtube me-2"></i>Youtube
            </a>
        </div>
    </div>
    </div>
    `;

    // CRITICAL FIX: Target the inner container of the mealDetails section for content injection
    const mealDetailsContainer = mealDetails.querySelector('.container');
    if (mealDetailsContainer) {
        mealDetailsContainer.innerHTML = box;
    }
}

function closeMealDetails() {
    mealDetails.style.opacity = '0';
    setTimeout(() => {
        mealDetails.style.display = 'none';
        data.style.display = 'flex'; // Show main meal view again
    }, 300);
}

// & categories ==========>

async function getCategories() {
    showLoading();
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/categories.php`
    );
    response = await response.json();
    displayCategories(response.categories);
    hideLoading();
}

function displayCategories(categories) {
    showContainer(categoriesContainer);
    categoriesList.innerHTML = categories
        .map(
            (category) =>
                `
            <div class="col-sm-12 col-md-6 col-lg-4">
                <div class="card rounded-2 cursor-pointer" onclick="getCategoryMeals('${
                    category.strCategory
                }'); hideContainer(categoriesContainer);">
                    <img src="${category.strCategoryThumb}" alt="Category" />
                    <div class="overlay text-center">
                    <h4>${category.strCategory}</h4>
                    <p>${category.strCategoryDescription
                        .split(" ")
                        .slice(0, 20)
                        .join(" ")}...</p>
                    </div>
                </div>
            </div>
            `
        )
        .join(" ");
}

// ^ ====================> area <==============================

async function getArea() {
    showLoading();
    let respone = await fetch(
        `https://www.themealdb.com/api/json/v1/1/list.php?a=list`
    );
    respone = await respone.json();
    displayArea(respone.meals);
    hideLoading();
}

async function getAreaMeals(area) {
    showLoading();
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`
    );
    response = await response.json();
    displayMeals(response.meals ? response.meals.slice(0, 20) : []);
    hideLoading();
}

function displayArea(area) {
    showContainer(areaContainer);
    areaList.innerHTML = area
        .map(
            (data) => `
            <div class="col-md-3">
                <div class="card rounded-2 text-center py-3 cursor-pointer" onclick="getAreaMeals('${data.strArea}'); hideContainer(areaContainer);">
                    <i class="fa-solid fa-earth-americas fa-3x mb-3"></i>
                    <h4 class="mb-0">${data.strArea}</h4> 
                </div>
            </div>
            `
        )
        .join(" ");
}

// , ====================> ingredients <==============================

async function getIngredients() {
    showLoading();
    let respone = await fetch(
        `https://www.themealdb.com/api/json/v1/1/list.php?i=list`
    );
    respone = await respone.json();
    displayIngredients(respone.meals ? respone.meals.slice(0, 20) : []);
    hideLoading();
}

async function getIngredientsMeals(ingredient) {
    showLoading();
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
    );
    response = await response.json();
    displayMeals(response.meals ? response.meals.slice(0, 20) : []);
    hideLoading();
}

function displayIngredients(ingredient) {
    showContainer(ingredientsContainer);
    ingredientsList.innerHTML = ingredient
        .map(
            (data) =>
                `
                <div class="col-md-3">
                    <div class="card rounded-2 cursor-pointer" onclick="getIngredientsMeals('${
                        data.strIngredient
                    }'); hideContainer(ingredientsContainer);">
                        <img src="https://www.themealdb.com/images/ingredients/${
                            data.strIngredient
                        }.png" alt="ingredient" />
                        <div class="overlay text-center">
                        <h4>${data.strIngredient}</h4>
                        <p>${data.strDescription?.split(" ")?.slice(0, 20)?.join(" ") ?? 'No description available'}...</p>
                        </div>
                    </div>
                </div>
                `
        )
        .join("");
}

// ~ ====================> search <==============================

async function searchByName(term) {
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${term}`
    );
    response = await response.json();
    displayMeals(response.meals);
}

async function searchByFLetter(term) {
    let effectiveTerm = term.trim() === "" ? "a" : term.trim().slice(0, 1);
    let response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?f=${effectiveTerm}`
    );
    response = await response.json();
    displayMeals(response.meals);
}

// Attach event listeners for search inputs
document.querySelector('#search input[placeholder="Search by Name"]').addEventListener('keyup', (e) => {
    searchByName(e.target.value);
});
document.querySelector('#search input[placeholder="Search by First Letter"]').addEventListener('keyup', (e) => {
    searchByFLetter(e.target.value);
});

// @ ====================> contact us <==============================

// Event listener for all contact inputs
document.querySelectorAll("#contact input").forEach(input => {
    input.addEventListener('keyup', inputsValidation);
});

function inputsValidation() {
    if (
        nameValidation() && emailValidation() && phoneValidation() &&
        ageValidation() && passwordValidation() && repasswordValidation()
    ) {
        submitBtn.classList.remove("disabled");
        submitBtn.style.cursor = "pointer";
    } else {
        submitBtn.classList.add("disabled");
        submitBtn.style.cursor = "not-allowed";
    }
}

// --- Validation Functions ---

function nameValidation() {
    const input = document.getElementById("uName");
    const isValid = /^[a-zA-Z ]+$/.test(input.value);
    nameWarning.style.display = isValid ? 'none' : 'block';
    return isValid;
}

function emailValidation() {
    const input = document.getElementById("email");
    const isValid = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(input.value);
    emailWarning.style.display = isValid ? 'none' : 'block';
    return isValid;
}

function phoneValidation() {
    const input = document.getElementById("phone");
    const isValid = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(input.value);
    phoneWarning.style.display = isValid ? 'none' : 'block';
    return isValid;
}

function ageValidation() {
    const input = document.getElementById("age");
    const isValid = /^(0?[1-9]|[1-9][0-9]|1[0-9]{2}|200)$/.test(input.value);
    ageWarning.style.display = isValid ? 'none' : 'block';
    return isValid;
}

function passwordValidation() {
    const input = document.getElementById("password");
    const isValid = /^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test(input.value);
    passwordWarning.style.display = isValid ? 'none' : 'block';
    return isValid;
}

function repasswordValidation() {
    const password = document.getElementById("password").value;
    const rePassword = document.getElementById("rePassword").value;
    const isValid = rePassword === password;
    rePasswordWarning.style.display = isValid ? 'none' : 'block';
    return isValid;
}

// Attach listeners specifically to update warnings on keyup
document.getElementById("uName").addEventListener('keyup', nameValidation);
document.getElementById("email").addEventListener('keyup', emailValidation);
document.getElementById("phone").addEventListener('keyup', phoneValidation);
document.getElementById("age").addEventListener('keyup', ageValidation);
document.getElementById("password").addEventListener('keyup', passwordValidation);
document.getElementById("rePassword").addEventListener('keyup', repasswordValidation);