import React, { useLayoutEffect, useEffect, useState } from "react";
import "./BatteryMenu.scss";
import axios from "axios";
import { useParams } from "react-router-dom";
import { Tooltip as ReactTooltip } from "react-tooltip";
import { API_URL2 } from "../../env";

function getBarColor(percentage) {
  // Ogranicz procent do zakresu 0-100
  percentage = Math.max(0, Math.min(percentage, 100));

  // Oblicz odcień (hue): 0 (czerwony) do 120 (zielony)
  const hue = (percentage / 100) * 120;

  // Zwróć kolor w formacie HSL (100% saturacji i 50% jasności dla żywego koloru)
  return `hsl(${hue}, 100%, 40%)`;
}

const SheftItem = ({ name, productNumber, imageUrl, battery }) => {
  const [value, setValue] = useState(0);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const imageRef = React.useRef(null);

  useEffect(() => {
    setTimeout(() => {
      setValue(Number(battery.toFixed(0)));
    }, 1000);

    if (imageUrl) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !isImageLoaded) {
              setIsImageLoaded(true);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: "50px",
        }
      );

      if (imageRef.current) {
        observer.observe(imageRef.current);
      }

      return () => {
        if (imageRef.current) {
          observer.unobserve(imageRef.current);
        }
      };
    }
  }, [imageUrl]);

  return (
    <div id={`shelf-item-${productNumber}`} className="shelf-item">
      <div className="product-info">
        <div className="product-number">{productNumber}</div>
        <div className="product-detail" ref={imageRef}>
          {imageUrl && isImageLoaded ? (
            <img src={imageUrl} alt={name} loading="lazy" />
          ) : (
            <div className="product-detail-placeholder">{name}</div>
          )}
        </div>
      </div>

      <div className="percentage-container">
        <div className="percentage-text">{value}%</div>

        <div
          className={`percentage-bar`}
          style={{
            width: `${value}%`,
            backgroundColor: getBarColor(value),
          }}
        ></div>

        <div className="separator"></div>
        <div className="separator"></div>
        <div className="separator"></div>
        <div className="separator"></div>
        <div className="separator"></div>
      </div>
    </div>
  );
};

export const BatteryMenu = ({ selectedItem }) => {
  const { shopId, zoneId } = useParams();
  const user = "XPL3309394";
  const address = selectedItem.address;
  // remove space from address
  console.log(address, "address");
  const filteredAddress = address
    .match(/M\d{3}\s\d{3}\s\d{3}/)[0]
    .replace(/\s+/g, "");
  console.log(filteredAddress, "filteredAddress");
  const [batteryData, setBatteryData] = useState(null);
  const [shelfs, setShelfs] = useState([]);
  const [shelfFrontWidth, setShelfFrontWidth] = useState(0);
  const [shelfWidth, setShelfWidth] = useState(0);
  const [isShelfMounted, setIsShelfMounted] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  const calculateShelfFront = () => {
    const shelf = document.querySelector(".shelf-base");
    const shelfContainer = document.querySelector(".shelf");
    if (shelf) {
      const shelfRect = shelf.getBoundingClientRect();
      setShelfFrontWidth(shelfRect.width);
      setShelfWidth(shelfContainer.getBoundingClientRect().width);
      setIsShelfMounted(true);
    }
  };

  useEffect(() => {
    setDataLoaded(false);

    axios
      .get(
        API_URL2 +
          `/VirtualStore/Shop/${shopId}/${zoneId}/get-report-details/1.1.10` +
          "|" +
          filteredAddress
      )
      .then((response) => {
        setBatteryData(response.data);
        setDataLoaded(true);
      });
  }, [selectedItem]);

  useEffect(() => {
    if (batteryData && batteryData.length > 0) {
      //group by batteryData.shelf
      const grouped = batteryData.reduce((acc, item) => {
        acc[item.shelf] = acc[item.shelf] || [];
        acc[item.shelf].push(item);
        return acc;
      }, {});
      setShelfs(grouped);
    }
  }, [batteryData]);

  useLayoutEffect(() => {
    calculateShelfFront();
    window.addEventListener("resize", calculateShelfFront);

    return () => {
      window.removeEventListener("resize", calculateShelfFront);
    };
  }, [shelfs]);

  if (!dataLoaded) {
    return (
      <div
        className="battery-menu"
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Ładowanie danych...
      </div>
    );
  }
  return (
    <div className="battery-menu">
      <div className="shelf-container">
        {Object.keys(shelfs).map((shelf) => {
          return (
            <div className="shelf" key={shelf}>
              <div className="shelf-base"></div>
              {isShelfMounted && (
                <div
                  className="shelf-front"
                  style={{
                    width: shelfFrontWidth + "px",
                    left: -(shelfFrontWidth - shelfWidth) / 2 + "px",
                  }}
                ></div>
              )}
              <div className="shelf-items">
                {shelfs[shelf].map((item) => {
                  return (
                    <div id="shelf-item" data-tooltip-content={item.name}>
                      <SheftItem
                        name={item.name}
                        key={item.id}
                        valueProps={0}
                        productNumber={item.articleId}
                        imageUrl={item.imageUrl}
                        battery={item.battery}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <ReactTooltip anchorId={`shelf-item`} place="top" html={"test"} />
    </div>
  );
};
