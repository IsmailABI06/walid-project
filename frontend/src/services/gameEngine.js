
export const calculateNextWeek = (currentHistory, playerOrder, gameData) => {
  const lastWeek = currentHistory[currentHistory.length - 1];
  const { role: userRole, config } = gameData;
  const { holdingCost, backlogCost, leadTime, initialOrder } = config;
  
  const defaultOrder = initialOrder ?? 4;

  const customerDemand = Math.floor(Math.random() * 5) + 4;

  const nextEntry = { 
    week: lastWeek.week + 1,
    customerDemand: customerDemand 
  };

  const roles = ['Retailer', 'Wholesaler', 'Distributor', 'Factory'];

  roles.forEach((r, index) => {
    const deliveryWeekIndex = currentHistory.length - leadTime;
    const incomingShipment = deliveryWeekIndex >= 0 
      ? (currentHistory[deliveryWeekIndex][`${r}Order`] ?? defaultOrder) 
      : defaultOrder; 

    let currentDemand = 0;
    if (r === 'Retailer') {
      currentDemand = customerDemand;
    } else {
      const downstreamRole = roles[index - 1];
      currentDemand = lastWeek[`${downstreamRole}Order`] ?? defaultOrder;
    }

    if (r === userRole) {
      nextEntry.userIncomingShipment = incomingShipment;
    }

    const availableStock = (lastWeek[r] || 0) + incomingShipment;
    const totalRequirement = currentDemand + (lastWeek[`${r}Backlog`] || 0);

    if (availableStock >= totalRequirement) {
      nextEntry[r] = availableStock - totalRequirement;
      nextEntry[`${r}Backlog`] = 0;
    } else {
      nextEntry[r] = 0;
      nextEntry[`${r}Backlog`] = totalRequirement - availableStock;
    }

    nextEntry[`${r}Order`] = (r === userRole) ? playerOrder : currentDemand;

    const weeklyCost = (nextEntry[r] * holdingCost) + (nextEntry[`${r}Backlog`] * backlogCost);
    nextEntry[`${r}TotalCost`] = (lastWeek[`${r}TotalCost`] || 0) + weeklyCost;
  });

  return nextEntry;
};