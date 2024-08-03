const addToCartBtn = document.querySelector('.buy-buttons .button.button--xl');
  if (addToCartBtn) {
   try {
        const url = new URL(window.location.href);
        const searchParams = url.searchParams;
        const queryID = searchParams.get('queryID');
      
        localStorage.setItem("ais_query_id", queryID);      
     
    } catch (error) {
      // No need to do anything in this scenario.
    }
  }