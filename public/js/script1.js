const sortCategories = document.querySelector("a.sortable-column");

let order = "ASC";

function toggleOrder() {
  if (order === "ASC") {
    order = "DESC";
  } else{
    order = "ASC";
  }
}

sortCategories.addEventListener("click", async () => {
  toggleOrder();
  
})