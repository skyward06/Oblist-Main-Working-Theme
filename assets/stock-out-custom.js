$(document).ready(function(){
  
 const customCSS = `
  .shopify-product-form { 
    display: flex!important;
    flex-direction: row-reverse;
    justify-content: flex-end;
    gap: 5px;
  }
 
  .back-in-stock, .back-in-stock form{
      display: flex;
  }
  .add-to-favoris{
      padding: 0px;
      background-color: inherit;
      border: none;
  }    
  .add-to-favoris{
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .product-info__buy-buttons .button, .buy-buttons {
    min-height: unset!important;
  }
  .product_wishlist.swym-button{
    padding: 0!important;
    width: 0!important;
    height: 0!important;
  }
  // .btn.klaviyo-bis-trigger{
    .control-group .btn {
    border: 2px solid #2d2d2f!important;
    background-color: #2d2d2f!important;
  }

`;

  let modal_css = `
    .control-group .btn {
      border: 2px solid #2d2d2f!important;
      background-color: #2d2d2f!important;
    }
  `;

  // Create a <style> element and append it to the document's <head>
  const styleElement = document.createElement("style");
  styleElement.type = "text/css";
  
  const sold_out_button_text = $('.buy-buttons .button.button--subdued div').text()
  let base_button = $('.btn.klaviyo-bis-trigger');
  let default_favoris_button = $('.product_wishlist.swym-button ')
  let buy_button = $('.buy-buttons');
  // let newForm = $('<div class="back-in-stock"> <input type="email" id="email" class="email-address klaviyo-bis-trigger" placeholder="Email address"></input> <button type="button" id="email-button" class="submit-button klaviyo-bis-trigger">Notify Me</button> <button type="button" class="add-to-favoris" data-with-epi="true" data-swaction="addToWishlist" data-product-id="8311928193289" data-variant-id="44630933340425" data-product-url="https://oblist.com/products/murano-bowl" aria-label="Add to {{wishlisttitle}}."> <svg width="30px" fill="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 28"> <path class="path-1" fill-rule="evenodd" clip-rule="evenodd" d="m14.723 4.699-1.277-1.423C10.726.245 6.275.205 3.5 3.187l-.478.514C.248 6.683.205 11.557 2.924 14.589l11.61 12.94 11.814-12.7c2.774-2.982 2.817-7.857.098-10.888L25.96 3.4C23.24.368 18.787.328 16.014 3.31L14.723 4.7Zm-.169 20.653 10.809-11.62c2.219-2.387 2.254-6.286.078-8.712l-.485-.54c-2.176-2.425-5.738-2.457-7.957-.072l-2.296 2.468-2.261-2.52C10.266 1.931 6.704 1.9 4.485 4.285l-.478.513c-2.219 2.386-2.254 6.286-.078 8.711l10.625 11.843Z" fill="#000"></path><path class="path-2" d="m14.382 5.065.334.372.34-.366 1.292-1.388c2.585-2.78 6.736-2.743 9.272.083l.485.541c2.535 2.826 2.494 7.37-.091 10.15L14.54 26.792 3.265 14.223C.73 11.397.77 6.853 3.356 4.073l.478-.513C6.419.78 10.57.817 13.106 3.643l1.276 1.422Z" fill="none" stroke="#000"></path> </svg> </button> </div>');
  let newForm = $('<div class="back-in-stock"> <button type="button" class="add-to-favoris" data-with-epi="true" data-swaction="addToWishlist" data-product-id="8311928193289" data-variant-id="44630933340425" data-product-url="https://oblist.com/products/murano-bowl" aria-label="Add to {{wishlisttitle666}}."> <svg width="30px" fill="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 28"> <path class="path-1" fill-rule="evenodd" clip-rule="evenodd" d="m14.723 4.699-1.277-1.423C10.726.245 6.275.205 3.5 3.187l-.478.514C.248 6.683.205 11.557 2.924 14.589l11.61 12.94 11.814-12.7c2.774-2.982 2.817-7.857.098-10.888L25.96 3.4C23.24.368 18.787.328 16.014 3.31L14.723 4.7Zm-.169 20.653 10.809-11.62c2.219-2.387 2.254-6.286.078-8.712l-.485-.54c-2.176-2.425-5.738-2.457-7.957-.072l-2.296 2.468-2.261-2.52C10.266 1.931 6.704 1.9 4.485 4.285l-.478.513c-2.219 2.386-2.254 6.286-.078 8.711l10.625 11.843Z" fill="#000"></path><path class="path-2" d="m14.382 5.065.334.372.34-.366 1.292-1.388c2.585-2.78 6.736-2.743 9.272.083l.485.541c2.535 2.826 2.494 7.37-.091 10.15L14.54 26.792 3.265 14.223C.73 11.397.77 6.853 3.356 4.073l.478-.513C6.419.78 10.57.817 13.106 3.643l1.276 1.422Z" fill="none" stroke="#000"></path> </svg> </button> </div>');
  
  if(sold_out_button_text === "En rupture" || sold_out_button_text === "Sold out"){
    // Add CSS
    
    styleElement.appendChild(document.createTextNode(customCSS));        
    document.head.appendChild(styleElement);

    // Change Page Content
    buy_button.empty();
    default_favoris_button.empty();
    // buy_button.append(newForm);
  
  }

    
})
