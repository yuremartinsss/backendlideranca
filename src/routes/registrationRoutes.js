const express = require('express')
const { createManualUserProfile, createProfileForExistingUser, updateUserProfile } = require('../services/registrationService')
const router = express.Router()


router.post('/manual', async (req, res) => {
  try {
    const { userData } = req.body

    if (!userData?.email) {
      return res.status(400).json({
        success: false,
        message: 'userData.email é obrigatório'
      })
    }

    const result = await createManualUserProfile(userData)

    res.json({
      success: true,
      message: 'Perfil manual criado com sucesso',
      data: result
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    })
  }
})

router.post('/create-profile', async (req, res) => {
  try {
    const { userId, userData } = req.body

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId é obrigatório'
      })
    }

    if (!userData?.email) {
      return res.status(400).json({
        success: false,
        message: 'userData.email é obrigatório'
      })
    }

    const result = await createProfileForExistingUser(userId, userData)

    res.json({
      success: true,
      message: 'Perfil criado com sucesso',
      data: result
    })

  } catch (error) {
    console.error('Erro ao criar perfil:', error)
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    })
  }
})

router.put('/update-profile', async (req, res) => {
  try {
    const { userId, userData } = req.body

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId é obrigatório'
      })
    }

    const result = await updateUserProfile(userId, userData)

    res.json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: result
    })

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error)
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    })
  }
})

module.exports = router
