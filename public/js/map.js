
              let maptoken=mapToken;
              console.log(maptoken)
           mapboxgl.accessToken= maptoken;
    const map = new mapboxgl.Map({
        
        container: 'map', // container ID
        center: splist.geometry.coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90
        zoom: 9 // starting zoom
    });
  

console.log("Database:", splist.geometry.coordinates);
 const marker1 = new mapboxgl.Marker({color : "#FF0000"})
        .setLngLat(splist.geometry.coordinates)
        .setPopup(new mapboxgl.Popup({offset: 25,})
        .setHTML(`<h4>${splist.location}</h4><p>Exact location provided after booking</p>`)
    )
    .addTo(map)