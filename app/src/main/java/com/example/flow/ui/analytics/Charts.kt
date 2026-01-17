package com.example.flow.ui.analytics

import android.graphics.Color
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import com.github.mikephil.charting.charts.LineChart
import com.github.mikephil.charting.charts.PieChart
import com.github.mikephil.charting.data.LineData
import com.github.mikephil.charting.data.LineDataSet
import com.github.mikephil.charting.data.PieData
import com.github.mikephil.charting.data.PieDataSet
import com.github.mikephil.charting.data.PieEntry
import com.github.mikephil.charting.data.Entry
import com.github.mikephil.charting.formatter.PercentFormatter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun PieChartView(
    data: Map<String, Long>,
    modifier: Modifier = Modifier
) {
    AndroidView(
        modifier = modifier,
        factory = { context ->
            PieChart(context).apply {
                description.isEnabled = false
                setUsePercentValues(true)
                setDrawEntryLabels(false)
                legend.isEnabled = true
                legend.textSize = 12f
                legend.textColor = Color.BLACK
                setEntryLabelTextSize(10f)
                setHoleColor(Color.TRANSPARENT)
                setTransparentCircleColor(Color.TRANSPARENT)
                setHoleRadius(58f)
                setTransparentCircleRadius(61f)
                setDrawCenterText(false)
                rotationAngle = 0f
                isRotationEnabled = true
                isHighlightPerTapEnabled = true
            }
        },
        update = { chart ->
            val entries = data.map { (category, amount) ->
                PieEntry(amount.toFloat(), category)
            }

            val dataSet = PieDataSet(entries, "Categories").apply {
                setColors(
                    Color.parseColor("#FF6B6B"),
                    Color.parseColor("#4ECDC4"),
                    Color.parseColor("#45B7D1"),
                    Color.parseColor("#96CEB4"),
                    Color.parseColor("#FFEAA7"),
                    Color.parseColor("#DDA0DD"),
                    Color.parseColor("#98D8C8"),
                    Color.parseColor("#F7DC6F")
                )
                valueTextColor = Color.BLACK
                valueTextSize = 12f
                valueFormatter = PercentFormatter(chart)
                sliceSpace = 2f
            }

            chart.data = PieData(dataSet)
            chart.invalidate()
        }
    )
}

@Composable
fun LineChartView(
    data: List<Pair<Long, Long>>,
    modifier: Modifier = Modifier
) {
    AndroidView(
        modifier = modifier,
        factory = { context ->
            LineChart(context).apply {
                description.isEnabled = false
                setTouchEnabled(true)
                isDragEnabled = true
                setScaleEnabled(false)
                setDrawGridBackground(false)
                setPinchZoom(false)
                setDrawBorders(false)
                axisLeft.isEnabled = true
                axisRight.isEnabled = false
                xAxis.isEnabled = true
                xAxis.textSize = 10f
                axisLeft.textSize = 10f
                legend.isEnabled = false
            }
        },
        update = { chart ->
            val entries = data.map { (timestamp, amount) ->
                Entry(timestamp.toFloat(), amount.toFloat())
            }

            val dataSet = LineDataSet(entries, "Spending").apply {
                color = Color.parseColor("#4ECDC4")
                setCircleColor(Color.parseColor("#4ECDC4"))
                lineWidth = 2f
                circleRadius = 4f
                setDrawCircleHole(false)
                valueTextSize = 10f
                setDrawFilled(true)
                fillColor = Color.parseColor("#4ECDC4")
                fillAlpha = 30
            }

            chart.data = LineData(dataSet)

            val xAxis = chart.xAxis
            xAxis.valueFormatter = com.github.mikephil.charting.formatter.IndexAxisValueFormatter(
                data.map { SimpleDateFormat("MM/dd", Locale.getDefault()).format(Date(it.first)) }.toTypedArray()
            )

            chart.notifyDataSetChanged()
            chart.invalidate()
        }
    )
}
