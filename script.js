// Calculate the balance after monthly compound interest is added.
function calculateBalance(principal, annualRate, months) {
  var balance = principal;
  var monthlyRate = annualRate / 100 / 12;
  var month;
  var previousBalance;
  var points = [];

  // Apply one month's interest at a time and remember each balance for the graph.
  for (month = 1; month <= months; month += 1) {
    previousBalance = balance;
    balance = balance * (1 + monthlyRate);
    points.push({
      month: month,
      balance: balance,
      monthlyInterest: balance - previousBalance
    });
  }

  return {
    principal: principal,
    annualRate: annualRate,
    months: months,
    finalBalance: balance,
    totalInterest: balance - principal,
    points: points
  };
}

// Show a number as Philippine pesos with two decimal places.
function formatPeso(amount) {
  return "₱" + amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Put the calculated values into the calculator and dashboard pages.
function showResults(result) {
  var finalBalance = document.getElementById("calc-res-total");
  var interestEarned = document.getElementById("calc-res-interest");
  var calculatorRate = document.getElementById("calc-res-rate");
  var dashboardTotal = document.getElementById("dash-total-revenue");
  var dashboardEarned = document.getElementById("dash-total-earned-pill");
  var lastMonth = document.getElementById("dash-last-month-diff");
  var dashboardInterest = document.getElementById("dash-growth-val");
  var dashboardDuration = document.getElementById("dash-growth-sub");
  var dailyAverage = document.getElementById("dash-daily-val");
  var rate = document.getElementById("dash-rate-val");
  var chartBadge = document.getElementById("chart-range-badge");
  var lastPoint = result.points[result.points.length - 1];
  var dailyInterest = result.totalInterest / (result.months * 30);

  if (finalBalance) {
    finalBalance.textContent = formatPeso(result.finalBalance);
  }
  if (interestEarned) {
    interestEarned.textContent = formatPeso(result.totalInterest);
  }
  if (calculatorRate) {
    calculatorRate.textContent = result.annualRate + "%";
  }
  if (dashboardTotal) {
    dashboardTotal.textContent = formatPeso(result.finalBalance);
  }
  if (dashboardEarned) {
    dashboardEarned.textContent = formatPeso(result.totalInterest);
  }
  if (lastMonth) {
    lastMonth.textContent = "+ " + formatPeso(lastPoint.monthlyInterest) + " this month";
  }
  if (dashboardInterest) {
    dashboardInterest.textContent = formatPeso(result.totalInterest);
  }
  if (dashboardDuration) {
    dashboardDuration.textContent = "Interest over " + result.months + " months";
  }
  if (dailyAverage) {
    dailyAverage.textContent = formatPeso(dailyInterest);
  }
  if (rate) {
    rate.textContent = result.annualRate + "%";
  }
  if (chartBadge) {
    chartBadge.textContent = result.months + "-Month Projection";
  }

  drawGraph(result);
}

// Draw a balance line and a shaded area inside the dashboard's SVG.
function drawGraph(result) {
  var chart = document.getElementById("growth-line-chart");
  var width = 600;
  var height = 300;
  var left = 78;
  var right = 22;
  var top = 34;
  var bottom = 48;
  var plotWidth = width - left - right;
  var plotHeight = height - top - bottom;
  var maximum = result.finalBalance * 1.1;
  var content = "";
  var linePath = "";
  var areaPath;
  var step;
  var value;
  var x;
  var y;
  var point;
  var monthLabels;
  var labelCount;
  var labelMonth;
  var month;

  if (!chart) {
    return;
  }

  // Draw six guide lines and their peso labels.
  for (step = 0; step <= 5; step += 1) {
    value = maximum * step / 5;
    y = top + plotHeight - (value / maximum) * plotHeight;
    content += '<line x1="' + left + '" y1="' + y.toFixed(1) + '" x2="' + (width - right) + '" y2="' + y.toFixed(1) + '" stroke="#D8E0E5"></line>';
    content += '<text class="chart-axis-label" x="' + (left - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + formatPeso(value).split(".")[0] + "</text>";
  }

  // Start the graph at the original amount, then connect each monthly balance.
  x = left;
  y = top + plotHeight - (result.principal / maximum) * plotHeight;
  linePath = "M " + x.toFixed(1) + " " + y.toFixed(1);

  for (month = 0; month < result.points.length; month += 1) {
    point = result.points[month];
    x = left + (point.month / result.months) * plotWidth;
    y = top + plotHeight - (point.balance / maximum) * plotHeight;
    linePath += " L " + x.toFixed(1) + " " + y.toFixed(1);
  }

  // Shade under the balance line to make the growth easy to see.
  areaPath = linePath +
    " L " + (width - right) + " " + (top + plotHeight) +
    " L " + left + " " + (top + plotHeight) + " Z";
  content += '<path d="' + areaPath + '" fill="#12b6d2" fill-opacity="0.22"></path>';
  content += '<path d="' + linePath + '" fill="none" stroke="#087e9a" stroke-width="3"></path>';

  // Draw the two axes and their titles.
  content += '<line x1="' + left + '" y1="' + top + '" x2="' + left + '" y2="' + (top + plotHeight) + '" stroke="#536573"></line>';
  content += '<line x1="' + left + '" y1="' + (top + plotHeight) + '" x2="' + (width - right) + '" y2="' + (top + plotHeight) + '" stroke="#536573"></line>';
  content += '<text class="chart-axis-title" x="20" y="' + (top + plotHeight / 2) + '" text-anchor="middle" transform="rotate(-90 20 ' + (top + plotHeight / 2) + ')">Balance</text>';
  content += '<text class="chart-axis-title" x="' + (left + plotWidth / 2) + '" y="' + (height - 7) + '" text-anchor="middle">Months</text>';

  // Label up to six months evenly across the horizontal axis.
  labelCount = Math.min(result.months, 6);
  monthLabels = [];
  for (step = 1; step <= labelCount; step += 1) {
    labelMonth = Math.ceil(step * result.months / labelCount);
    if (monthLabels.indexOf(labelMonth) === -1) {
      monthLabels.push(labelMonth);
    }
  }
  for (step = 0; step < monthLabels.length; step += 1) {
    month = monthLabels[step];
    x = left + (month / result.months) * plotWidth;
    content += '<text class="chart-axis-label" x="' + x.toFixed(1) + '" y="' + (top + plotHeight + 22) + '" text-anchor="middle">' + month + "</text>";
  }

  chart.innerHTML = content;
}

// Recalculate after form submission and save the inputs for the other pages.
function submitCalculator(event) {
  var principal = Number(document.getElementById("calc-amount").value);
  var annualRate = Number(document.getElementById("calc-interest").value);
  var months = Number(document.getElementById("calc-months").value);
  var result;

  event.preventDefault();
  if (!Number.isFinite(principal) || principal <= 0 || principal > 1000000000 ||
      !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100 ||
      !Number.isInteger(months) || months < 1 || months > 600) {
    window.alert("Enter an amount from ₱1 to ₱1,000,000,000, an interest rate from 0% to 100%, and 1 to 600 months.");
    return;
  }

  result = calculateBalance(principal, annualRate, months);
  showResults(result);

  try {
    window.localStorage.setItem("raiseUpCalculation", JSON.stringify({
      principal: principal,
      annualRate: annualRate,
      months: months
    }));
  } catch (error) {
    window.alert("The result was calculated, but could not be saved for the other pages.");
    console.error("Unable to save the calculator settings.", error);
  }
}

// Load the last saved inputs, or use the simple starting example.
function startPage() {
  var form = document.getElementById("calculator-form");
  var amountInput = document.getElementById("calc-amount");
  var rateInput = document.getElementById("calc-interest");
  var monthsInput = document.getElementById("calc-months");
  var saved = null;
  var principal = 5000;
  var annualRate = 4.5;
  var months = 3;

  try {
    saved = JSON.parse(window.localStorage.getItem("raiseUpCalculation"));
  } catch (error) {
    console.error("Unable to read the saved calculator settings.", error);
  }

  if (saved && Number.isFinite(saved.principal) && saved.principal > 0 &&
      Number.isFinite(saved.annualRate) && saved.annualRate >= 0 && saved.annualRate <= 100 &&
      Number.isInteger(saved.months) && saved.months >= 1 && saved.months <= 600) {
    principal = saved.principal;
    annualRate = saved.annualRate;
    months = saved.months;
  }

  if (amountInput) {
    amountInput.value = String(principal);
    rateInput.value = String(annualRate);
    monthsInput.value = String(months);
  }
  if (form) {
    form.addEventListener("submit", submitCalculator);
  }

  // Use the same saved calculation on the dashboard and calculator page.
  showResults(calculateBalance(principal, annualRate, months));
}

document.addEventListener("DOMContentLoaded", startPage);
