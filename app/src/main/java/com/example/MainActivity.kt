package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.data.AlmanacRepository
import com.example.data.AppDatabase
import com.example.ui.AlmanacApp
import com.example.ui.AlmanacViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val db = AppDatabase.getInstance(applicationContext)
        val repository = AlmanacRepository(db.profileDao(), db.dailyNoteDao())

        setContent {
            val viewModel: AlmanacViewModel = viewModel(
                factory = AlmanacViewModel.Factory(repository)
            )
            AlmanacApp(viewModel = viewModel)
        }
    }
}
